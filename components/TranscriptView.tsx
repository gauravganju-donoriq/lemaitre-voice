"use client";

import { useEffect, useMemo, useRef } from "react";
import { TranscriptEntry } from "@/lib/retell";
import { formatClock } from "@/lib/format";
import { Panel } from "./ui";

type Turn =
  | {
      kind: "message";
      role: "agent" | "user";
      content: string;
      words: { word: string; start?: number; end?: number }[];
      start?: number;
      end?: number;
      index: number;
    }
  | {
      kind: "node";
      label: string;
      time?: number;
      index: number;
    }
  | {
      kind: "tool";
      label: string;
      index: number;
    };

function buildTurns(entries: TranscriptEntry[]): Turn[] {
  return entries.map((e, index) => {
    if (e.role === "node_transition") {
      return {
        kind: "node",
        label: e.new_node_name ?? e.new_node_id ?? "node",
        time: e.time_sec,
        index,
      };
    }
    if (e.role === "tool_call_invocation") {
      return {
        kind: "tool",
        label: e.name ?? "tool call",
        index,
      };
    }
    const words = e.words ?? [];
    return {
      kind: "message",
      role: e.role === "user" ? "user" : "agent",
      content: e.content ?? words.map((w) => w.word).join(""),
      words,
      start: words[0]?.start,
      end: words[words.length - 1]?.end,
      index,
    };
  });
}

export function TranscriptView({
  entries,
  currentTime,
  onSeek,
}: {
  entries: TranscriptEntry[];
  currentTime: number;
  onSeek: (sec: number) => void;
}) {
  const turns = useMemo(() => buildTurns(entries), [entries]);
  const activeRef = useRef<HTMLDivElement>(null);

  const activeIndex = useMemo(() => {
    let active = -1;
    for (const t of turns) {
      if (t.kind !== "message") continue;
      if (t.start === undefined) continue;
      if (currentTime >= t.start - 0.15) active = t.index;
    }
    return active;
  }, [turns, currentTime]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  if (turns.length === 0) {
    return (
      <Panel title="Transcript">
        <p className="text-sm text-muted">
          No transcript available. Detail may still be processing, or the call
          had no speech.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Transcript">
      <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
        {turns.map((t) => {
          if (t.kind === "node") {
            return (
              <button
                key={t.index}
                onClick={() => t.time !== undefined && onSeek(t.time)}
                className="flex w-full items-center gap-2 text-left"
              >
                <span className="h-px flex-1 bg-border" />
                <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                  → {t.label}
                  {t.time !== undefined ? ` · ${formatClock(t.time)}` : ""}
                </span>
                <span className="h-px flex-1 bg-border" />
              </button>
            );
          }

          if (t.kind === "tool") {
            return (
              <div
                key={t.index}
                className="mx-auto w-fit rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300"
              >
                tool: {t.label}
              </div>
            );
          }

          const isAgent = t.role === "agent";
          const active = t.index === activeIndex;
          return (
            <div
              key={t.index}
              ref={active ? activeRef : undefined}
              className={`flex ${isAgent ? "justify-start" : "justify-end"}`}
            >
              <button
                onClick={() => t.start !== undefined && onSeek(t.start)}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-left transition ${
                  isAgent
                    ? "rounded-tl-sm bg-surface-2"
                    : "rounded-tr-sm bg-accent/15"
                } ${active ? "ring-1 ring-accent/50" : ""}`}
              >
                <div className="mb-0.5 flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted">
                  <span>{isAgent ? "Agent" : "Caller"}</span>
                  {t.start !== undefined && (
                    <span className="tabular-nums">{formatClock(t.start)}</span>
                  )}
                </div>
                <TurnText turn={t} currentTime={currentTime} />
              </button>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function TurnText({
  turn,
  currentTime,
}: {
  turn: Extract<Turn, { kind: "message" }>;
  currentTime: number;
}) {
  if (!turn.words.length) {
    return <span className="text-sm text-foreground/90">{turn.content}</span>;
  }
  return (
    <span className="text-sm leading-relaxed text-foreground/90">
      {turn.words.map((w, i) => {
        const spoken =
          w.start !== undefined && currentTime >= w.start - 0.05;
        const speaking =
          w.start !== undefined &&
          w.end !== undefined &&
          currentTime >= w.start - 0.05 &&
          currentTime <= w.end + 0.05;
        return (
          <span
            key={i}
            className={
              speaking
                ? "rounded bg-accent/30 text-foreground"
                : spoken
                ? "text-foreground"
                : "text-foreground/55"
            }
          >
            {w.word}
          </span>
        );
      })}
    </span>
  );
}
