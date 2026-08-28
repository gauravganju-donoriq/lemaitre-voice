import { Suspense } from "react";
import { CallConsole } from "@/components/CallConsole";

export default function Home() {
  return (
    <div className="flex h-screen flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-5 py-3">
        <div>
          <h1 className="text-sm font-semibold text-foreground">
            LeMaitre Voice · Call Review
          </h1>
          <p className="text-[11px] text-muted">
            Summary, extracted record, transcript, recording, and raw payload
            from Retell
          </p>
        </div>
        <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted">
          Live from Retell API
        </span>
      </header>
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-sm text-muted">
            Loading…
          </div>
        }
      >
        <CallConsole />
      </Suspense>
    </div>
  );
}
