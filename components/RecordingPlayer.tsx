"use client";

import { RefObject, useEffect, useRef, useState } from "react";
import { formatClock } from "@/lib/format";
import { Panel } from "./ui";

export function RecordingPlayer({
  src,
  audioRef,
  onTime,
}: {
  src?: string;
  audioRef: RefObject<HTMLAudioElement | null>;
  onTime: (t: number) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [rate, setRate] = useState(1);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrent(audio.currentTime);
      onTime(audio.currentTime);
    };
    const onLoaded = () => setDuration(audio.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("durationchange", onLoaded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("durationchange", onLoaded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [audioRef, onTime, src]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play();
    else audio.pause();
  }

  function seekFromEvent(e: React.MouseEvent) {
    const audio = audioRef.current;
    const bar = barRef.current;
    if (!audio || !bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = pct * duration;
  }

  function skip(delta: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(
      duration || audio.duration || 0,
      Math.max(0, audio.currentTime + delta)
    );
  }

  function cycleRate() {
    const rates = [1, 1.25, 1.5, 2, 0.75];
    const next = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  }

  if (!src) {
    return (
      <Panel title="Recording">
        <p className="text-sm text-muted">No recording available for this call.</p>
      </Panel>
    );
  }

  const pct = duration ? (current / duration) * 100 : 0;

  return (
    <Panel title="Recording">
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-black transition hover:opacity-90"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 2.5v11a.5.5 0 0 0 .76.43l9-5.5a.5.5 0 0 0 0-.86l-9-5.5A.5.5 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>

        <button
          onClick={() => skip(-10)}
          className="shrink-0 rounded-md border border-border px-2 py-1 text-[11px] text-muted hover:text-foreground"
        >
          −10s
        </button>

        <div className="flex-1">
          <div
            ref={barRef}
            onClick={seekFromEvent}
            className="group relative h-2 cursor-pointer rounded-full bg-surface-2"
          >
            <div
              className="absolute left-0 top-0 h-full rounded-full bg-accent"
              style={{ width: `${pct}%` }}
            />
            <div
              className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-accent opacity-0 transition group-hover:opacity-100"
              style={{ left: `calc(${pct}% - 6px)` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted">
            <span>{formatClock(current)}</span>
            <span>{formatClock(duration)}</span>
          </div>
        </div>

        <button
          onClick={() => skip(10)}
          className="shrink-0 rounded-md border border-border px-2 py-1 text-[11px] text-muted hover:text-foreground"
        >
          +10s
        </button>

        <button
          onClick={cycleRate}
          className="shrink-0 rounded-md border border-border px-2 py-1 text-[11px] tabular-nums text-muted hover:text-foreground"
        >
          {rate}×
        </button>
      </div>

      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-[11px] text-muted underline decoration-dotted hover:text-foreground"
      >
        Open raw WAV
      </a>
    </Panel>
  );
}
