"use client";

import { useState } from "react";
import { Call } from "@/lib/retell";
import { Panel } from "./ui";
import { CopyButton } from "./CopyButton";

export function RawPayload({ call }: { call: Call }) {
  const [open, setOpen] = useState(false);
  const json = JSON.stringify(call.raw, null, 2);

  return (
    <Panel
      title="Raw payload"
      right={
        <div className="flex items-center gap-1.5">
          <CopyButton value={json} label="Copy JSON" />
          <button
            onClick={() => setOpen((o) => !o)}
            className="rounded-md border border-border px-2 py-1 text-[11px] text-muted hover:text-foreground"
          >
            {open ? "Collapse" : "Expand"}
          </button>
        </div>
      }
    >
      <p className="mb-3 text-[11px] text-muted">
        This is exactly what the post-call webhook delivers (the{" "}
        <code className="rounded bg-surface-2 px-1">get-call</code> response). Every
        panel above is rendered from these fields.
      </p>
      {open && (
        <pre className="max-h-[60vh] overflow-auto rounded-lg border border-border bg-[#0d0f15] p-3 text-[11px] leading-relaxed text-foreground/80">
          {json}
        </pre>
      )}
    </Panel>
  );
}
