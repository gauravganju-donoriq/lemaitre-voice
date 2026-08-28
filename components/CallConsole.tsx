"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AgentSummary, Call } from "@/lib/retell";
import { CallList } from "./CallList";
import { CallDetail } from "./CallDetail";

export function CallConsole() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("call") ?? undefined;

  const [agents, setAgents] = useState<AgentSummary[]>([]);
  const [agentId, setAgentId] = useState<string>("");
  const [direction, setDirection] = useState<string>("");

  const [calls, setCalls] = useState<Call[]>([]);
  const [paginationKey, setPaginationKey] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then((d) => setAgents(d.items ?? []))
      .catch(() => {});
  }, []);

  const loadCalls = useCallback(
    async (opts: { append?: boolean; cursor?: string } = {}) => {
      const { append = false, cursor } = opts;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/calls", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            agentId: agentId || undefined,
            direction: direction || undefined,
            limit: 30,
            paginationKey: cursor,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load calls");
        setCalls((prev) =>
          append ? [...prev, ...data.items] : data.items
        );
        setPaginationKey(data.pagination_key);
        setHasMore(Boolean(data.has_more));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load calls");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [agentId, direction]
  );

  useEffect(() => {
    loadCalls();
  }, [loadCalls]);

  const select = useCallback(
    (id: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("call", id);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return (
    <div className="flex h-full min-h-0 flex-1">
      {/* Left: list + filters */}
      <aside className="flex w-[340px] shrink-0 flex-col border-r border-border bg-surface/40">
        <div className="space-y-2 border-b border-border p-3">
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
          >
            <option value="">All agents</option>
            {agents.map((a) => (
              <option key={a.agent_id} value={a.agent_id}>
                {a.agent_name ?? a.agent_id}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            {["", "inbound", "outbound"].map((d) => (
              <button
                key={d || "all"}
                onClick={() => setDirection(d)}
                className={`flex-1 rounded-lg border px-2 py-1 text-[11px] capitalize transition ${
                  direction === d
                    ? "border-accent/50 bg-accent/10 text-foreground"
                    : "border-border bg-surface-2 text-muted hover:text-foreground"
                }`}
              >
                {d || "all"}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {error ? (
            <div className="m-3 rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 text-xs text-rose-200">
              {error}
            </div>
          ) : (
            <CallList
              calls={calls}
              selectedId={selectedId}
              onSelect={select}
              loading={loading}
              hasMore={hasMore}
              onLoadMore={() =>
                loadCalls({ append: true, cursor: paginationKey })
              }
              loadingMore={loadingMore}
            />
          )}
        </div>
      </aside>

      {/* Right: detail */}
      <main className="min-w-0 flex-1 overflow-y-auto">
        {selectedId ? (
          <CallDetail key={selectedId} callId={selectedId} />
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <div>
              <div className="text-sm font-medium text-foreground">
                Select a call
              </div>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Pick a call on the left to see its summary, extracted intake
                record, transcript synced to the recording, flow path, and the
                raw payload.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
