"use client";

import { Call } from "@/lib/retell";
import { formatClock } from "@/lib/format";
import { Panel } from "./ui";

export function FlowPath({
  call,
  onSeek,
}: {
  call: Call;
  onSeek: (sec: number) => void;
}) {
  const transitions = (call.transcript_with_tool_calls ?? []).filter(
    (e) => e.role === "node_transition"
  );

  if (transitions.length === 0) {
    return null;
  }

  return (
    <Panel title="Flow path">
      <ol className="space-y-0">
        {transitions.map((t, i) => {
          const name = t.new_node_name ?? t.new_node_id ?? "node";
          const last = i === transitions.length - 1;
          return (
            <li key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-accent/60 bg-accent/20" />
                {!last && <span className="w-px flex-1 bg-border" />}
              </div>
              <button
                onClick={() => t.time_sec !== undefined && onSeek(t.time_sec)}
                className="flex-1 pb-3 text-left"
              >
                <div className="text-sm font-medium text-foreground">{name}</div>
                <div className="text-[11px] text-muted">
                  {t.time_sec !== undefined ? formatClock(t.time_sec) : "—"}
                  {t.transition_type ? ` · ${t.transition_type}` : ""}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
