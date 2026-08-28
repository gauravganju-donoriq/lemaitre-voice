"use client";

import { useState } from "react";

export function CopyButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard may be unavailable; ignore
    }
  }

  return (
    <button
      onClick={copy}
      className={`rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted transition hover:bg-white/5 hover:text-foreground ${className}`}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
