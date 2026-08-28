"use client";

import { Call } from "@/lib/retell";
import {
  formatCost,
  formatDuration,
  formatPhone,
  formatTimestampFull,
} from "@/lib/format";
import { Badge, sentimentTone } from "./ui";
import { CopyButton } from "./CopyButton";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className="truncate text-sm text-foreground">{value}</div>
    </div>
  );
}

export function CallHeader({ call }: { call: Call }) {
  const llmP50 = call.latency?.llm?.p50;
  const e2eP50 = call.latency?.e2e?.p50;

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-foreground">
            {call.agent_name ?? "Unknown agent"}
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <code className="truncate rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted">
              {call.call_id}
            </code>
            <CopyButton value={call.call_id} label="Copy ID" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="blue">{call.call_type?.replace(/_/g, " ") ?? "call"}</Badge>
          <Badge tone="neutral">{call.call_status ?? "-"}</Badge>
          {call.call_analysis?.call_successful === true && (
            <Badge tone="green">Successful</Badge>
          )}
          {call.call_analysis?.call_successful === false && (
            <Badge tone="red">Unsuccessful</Badge>
          )}
          {call.call_analysis?.user_sentiment && (
            <Badge tone={sentimentTone(call.call_analysis.user_sentiment)}>
              {call.call_analysis.user_sentiment}
            </Badge>
          )}
          {call.is_scrubbed && <Badge tone="amber">PII scrubbed</Badge>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
        <Stat label="Started" value={formatTimestampFull(call.start_timestamp)} />
        <Stat label="Duration" value={formatDuration(call.duration_ms)} />
        <Stat
          label="Direction"
          value={call.direction ? call.direction : "-"}
        />
        <Stat
          label="Disconnect"
          value={call.disconnection_reason?.replace(/_/g, " ") ?? "-"}
        />
        <Stat label="From" value={formatPhone(call.from_number)} />
        <Stat label="To" value={formatPhone(call.to_number)} />
        <Stat label="Cost" value={formatCost(call.call_cost?.combined_cost)} />
        <Stat
          label="Latency p50"
          value={
            llmP50 || e2eP50
              ? `LLM ${llmP50 ? Math.round(llmP50) : "-"}ms${
                  e2eP50 ? ` · E2E ${Math.round(e2eP50)}ms` : ""
                }`
              : "-"
          }
        />
      </div>
    </div>
  );
}
