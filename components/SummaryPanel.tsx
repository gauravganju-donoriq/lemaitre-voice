"use client";

import { Call } from "@/lib/retell";
import { Badge, Panel, sentimentTone } from "./ui";

export function SummaryPanel({ call }: { call: Call }) {
  const analysis = call.call_analysis;
  const summary = analysis?.call_summary;
  const briefing = analysis?.custom_analysis_data?.screener_briefing as
    | string
    | undefined;

  return (
    <Panel
      title="Summary"
      right={
        <div className="flex items-center gap-1.5">
          {analysis?.in_voicemail && <Badge tone="amber">Voicemail</Badge>}
          {analysis?.user_sentiment && (
            <Badge tone={sentimentTone(analysis.user_sentiment)}>
              {analysis.user_sentiment}
            </Badge>
          )}
        </div>
      }
    >
      {summary ? (
        <p className="text-sm leading-relaxed text-foreground/90">{summary}</p>
      ) : (
        <p className="text-sm text-muted">No summary generated for this call.</p>
      )}

      {briefing && (
        <div className="mt-4 rounded-lg border border-accent/20 bg-accent/5 p-3">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-accent">
            Screener briefing
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">{briefing}</p>
        </div>
      )}
    </Panel>
  );
}
