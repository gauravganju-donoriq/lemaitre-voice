"use client";

import { Call } from "@/lib/retell";
import { formatDuration, formatPhone, formatRelative } from "@/lib/format";
import { Badge, sentimentTone } from "./ui";

function outcomeBadge(call: Call) {
  const ok = call.call_analysis?.call_successful;
  if (ok === true) return <Badge tone="green">Success</Badge>;
  if (ok === false) return <Badge tone="red">Unsuccessful</Badge>;
  return <Badge tone="neutral">Pending</Badge>;
}

export function CallList({
  calls,
  selectedId,
  onSelect,
  loading,
  hasMore,
  onLoadMore,
  loadingMore,
}: {
  calls: Call[];
  selectedId?: string;
  onSelect: (id: string) => void;
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  loadingMore: boolean;
}) {
  if (loading) {
    return (
      <div className="space-y-2 p-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-[76px] animate-pulse rounded-lg border border-border bg-surface-2"
          />
        ))}
      </div>
    );
  }

  if (calls.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted">
        No calls match these filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <ul className="divide-y divide-border">
        {calls.map((call) => {
          const active = call.call_id === selectedId;
          const purpose =
            (call.call_analysis?.custom_analysis_data?.call_purpose as string) ??
            (call.call_analysis?.custom_analysis_data?.call_reason as string);
          return (
            <li key={call.call_id}>
              <button
                onClick={() => onSelect(call.call_id)}
                className={`w-full px-4 py-3 text-left transition ${
                  active
                    ? "bg-accent/10 ring-1 ring-inset ring-accent/40"
                    : "hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-foreground">
                    {call.agent_name ?? "Unknown agent"}
                  </span>
                  <span className="shrink-0 text-[11px] text-muted">
                    {formatRelative(call.start_timestamp)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                  <span className="capitalize">{call.direction ?? "-"}</span>
                  <span>·</span>
                  <span className="truncate">
                    {formatPhone(call.from_number)} → {formatPhone(call.to_number)}
                  </span>
                  <span>·</span>
                  <span>{formatDuration(call.duration_ms)}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {outcomeBadge(call)}
                  {call.call_analysis?.user_sentiment && (
                    <Badge tone={sentimentTone(call.call_analysis.user_sentiment)}>
                      {call.call_analysis.user_sentiment}
                    </Badge>
                  )}
                  {purpose && <Badge tone="violet">{purpose.replace(/_/g, " ")}</Badge>}
                  {call.is_scrubbed && (
                    <Badge tone="amber" title="PII scrubbed (everything_except_pii)">
                      scrubbed
                    </Badge>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      {hasMore && (
        <div className="p-3">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="w-full rounded-lg border border-border bg-surface-2 py-2 text-sm text-muted transition hover:text-foreground disabled:opacity-50"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
