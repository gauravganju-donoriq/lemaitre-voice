import { NextResponse } from "next/server";
import { AgentSummary, retellFetch } from "@/lib/retell";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await retellFetch<{ items?: AgentSummary[] } | AgentSummary[]>(
      "/v2/list-agents",
      { method: "POST", body: JSON.stringify({ limit: 1000 }) }
    );
    const items = Array.isArray(data) ? data : data.items ?? [];
    const agents: AgentSummary[] = items.map((a) => ({
      agent_id: a.agent_id,
      agent_name: a.agent_name,
      voice_name: a.voice_name,
      voice_avatar_url: a.voice_avatar_url,
      channel: a.channel,
      response_engine_type: a.response_engine_type,
    }));
    return NextResponse.json({ items: agents });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
