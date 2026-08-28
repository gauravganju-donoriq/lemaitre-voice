"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Call } from "@/lib/retell";
import { CallHeader } from "./CallHeader";
import { SummaryPanel } from "./SummaryPanel";
import { ExtractedRecord } from "./ExtractedRecord";
import { RecordingPlayer } from "./RecordingPlayer";
import { TranscriptView } from "./TranscriptView";
import { FlowPath } from "./FlowPath";
import { RawPayload } from "./RawPayload";

export function CallDetail({ callId }: { callId: string }) {
  const [call, setCall] = useState<Call | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setCall(null);
    setCurrentTime(0);

    fetch(`/api/calls/${callId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load call");
        return data as Call;
      })
      .then((data) => {
        if (!cancelled) setCall(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [callId]);

  const seek = useCallback((sec: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = sec;
    setCurrentTime(sec);
    audio.play().catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <div className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
        <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
        <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-200">
          {error}
        </div>
      </div>
    );
  }

  if (!call) return null;

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <CallHeader call={call} />
      <SummaryPanel call={call} />
      <RecordingPlayer
        src={call.recording_url}
        audioRef={audioRef}
        onTime={setCurrentTime}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <TranscriptView
          entries={call.transcript_with_tool_calls ?? []}
          currentTime={currentTime}
          onSeek={seek}
        />
        <div className="space-y-4">
          <ExtractedRecord call={call} />
          <FlowPath call={call} onSeek={seek} />
        </div>
      </div>
      <RawPayload call={call} />
    </div>
  );
}
