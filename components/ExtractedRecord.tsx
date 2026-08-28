"use client";

import { useMemo } from "react";
import { Call } from "@/lib/retell";
import {
  FIELD_GROUPS,
  formatValue,
  humanizeKey,
  isEmptyValue,
  isKnownField,
} from "@/lib/analysisFields";
import { Panel } from "./ui";

type Row = { key: string; label: string; value: unknown };

function FieldRow({ row }: { row: Row }) {
  const empty = isEmptyValue(row.value);
  const long =
    typeof row.value === "string" && row.value.length > 60 && !empty;

  if (long) {
    return (
      <div className="border-t border-border/60 py-2 first:border-t-0">
        <div className="text-[11px] text-muted">{row.label}</div>
        <div className="mt-0.5 whitespace-pre-wrap text-sm text-foreground/90">
          {formatValue(row.value)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-border/60 py-1.5 first:border-t-0">
      <span className="text-[11px] text-muted">{row.label}</span>
      <span
        className={`text-right text-sm ${
          empty ? "text-muted/50" : "font-medium text-foreground"
        }`}
      >
        {empty ? "—" : formatValue(row.value)}
      </span>
    </div>
  );
}

export function ExtractedRecord({ call }: { call: Call }) {
  const data = call.call_analysis?.custom_analysis_data ?? {};

  const { groups, otherRows, filled, total } = useMemo(() => {
    const present = new Set(Object.keys(data));
    let filled = 0;
    let total = 0;

    const groups = FIELD_GROUPS.map((g) => {
      const rows: Row[] = g.fields
        .filter((f) => present.has(f.key))
        .map((f) => {
          const value = data[f.key];
          total += 1;
          if (!isEmptyValue(value)) filled += 1;
          return { key: f.key, label: f.label, value };
        });
      return { title: g.title, rows };
    }).filter((g) => g.rows.length > 0);

    const otherRows: Row[] = Object.keys(data)
      .filter((k) => !isKnownField(k))
      .map((k) => {
        const value = data[k];
        total += 1;
        if (!isEmptyValue(value)) filled += 1;
        return { key: k, label: humanizeKey(k), value };
      });

    return { groups, otherRows, filled, total };
  }, [data]);

  if (total === 0) {
    return (
      <Panel title="Extracted record">
        <p className="text-sm text-muted">
          No structured fields were captured for this call.
        </p>
      </Panel>
    );
  }

  return (
    <Panel
      title="Extracted record"
      right={
        <span className="text-[11px] text-muted">
          {filled} of {total} captured
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g.title}>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent/80">
              {g.title}
            </h3>
            <div>
              {g.rows.map((row) => (
                <FieldRow key={row.key} row={row} />
              ))}
            </div>
          </div>
        ))}
        {otherRows.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
              Other captured fields
            </h3>
            <div>
              {otherRows.map((row) => (
                <FieldRow key={row.key} row={row} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
