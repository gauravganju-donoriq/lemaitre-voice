import { NextRequest, NextResponse } from "next/server";
import { normalizeCall, retellFetch } from "@/lib/retell";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ callId: string }> }
) {
  try {
    const { callId } = await params;
    const data = await retellFetch<Record<string, unknown>>(
      `/v2/get-call/${encodeURIComponent(callId)}`
    );
    return NextResponse.json(normalizeCall(data));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
