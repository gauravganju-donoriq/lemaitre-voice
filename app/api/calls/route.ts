import { NextRequest, NextResponse } from "next/server";
import { normalizeCall, retellFetch } from "@/lib/retell";

export const dynamic = "force-dynamic";

type ListBody = {
  agentId?: string;
  direction?: "inbound" | "outbound";
  limit?: number;
  paginationKey?: string;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as ListBody;

    const filter_criteria: Record<string, unknown> = {};
    if (body.agentId) {
      filter_criteria.agent = [{ agent_id: body.agentId }];
    }
    if (body.direction) {
      filter_criteria.direction = {
        type: "enum",
        op: "in",
        value: [body.direction],
      };
    }

    const requestBody: Record<string, unknown> = {
      sort_order: "descending",
      limit: body.limit ?? 30,
    };
    if (Object.keys(filter_criteria).length > 0) {
      requestBody.filter_criteria = filter_criteria;
    }
    if (body.paginationKey) {
      requestBody.pagination_key = body.paginationKey;
    }

    const data = await retellFetch<{
      items: Record<string, unknown>[];
      pagination_key?: string;
      has_more?: boolean;
    }>("/v3/list-calls", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    return NextResponse.json({
      items: (data.items ?? []).map(normalizeCall),
      pagination_key: data.pagination_key,
      has_more: data.has_more ?? false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
