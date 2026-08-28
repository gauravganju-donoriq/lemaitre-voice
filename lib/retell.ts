const RETELL_BASE = "https://api.retellai.com";

export type TranscriptWord = {
  word: string;
  start?: number;
  end?: number;
};

export type TranscriptEntry = {
  role: "agent" | "user" | "node_transition" | "tool_call_invocation" | string;
  content?: string;
  words?: TranscriptWord[];
  metadata?: Record<string, unknown>;
  // node_transition entries
  former_node_id?: string;
  former_node_name?: string;
  new_node_id?: string;
  new_node_name?: string;
  time_sec?: number;
  transition_type?: string;
  // tool call entries
  name?: string;
  arguments?: string;
};

export type CallAnalysis = {
  call_successful?: boolean;
  call_summary?: string;
  in_voicemail?: boolean;
  user_sentiment?: string;
  custom_analysis_data?: Record<string, unknown>;
};

export type ProductCost = {
  product: string;
  unit_price: number;
  cost: number;
};

export type CallCost = {
  product_costs?: ProductCost[];
  total_duration_seconds?: number;
  total_duration_unit_price?: number;
  combined_cost?: number;
};

export type LatencyStat = {
  p50?: number;
  p90?: number;
  p95?: number;
  p99?: number;
  min?: number;
  max?: number;
  num?: number;
  sum?: number;
  values?: number[];
};

export type Latency = Record<string, LatencyStat>;

/**
 * A single normalized call. Retell returns `scrubbed_*` variants of several
 * fields when an agent runs with `data_storage_setting: "everything_except_pii"`.
 * `normalizeCall` collapses those onto the canonical names below and records
 * whether the payload was scrubbed.
 */
export type Call = {
  call_id: string;
  call_type?: string;
  agent_id?: string;
  agent_version?: number;
  agent_name?: string;
  call_status?: string;
  start_timestamp?: number;
  end_timestamp?: number;
  duration_ms?: number;
  direction?: string;
  from_number?: string;
  to_number?: string;
  disconnection_reason?: string;
  data_storage_setting?: string;

  recording_url?: string;
  recording_multi_channel_url?: string;
  public_log_url?: string;

  transcript_with_tool_calls?: TranscriptEntry[];
  call_analysis?: CallAnalysis;
  collected_dynamic_variables?: Record<string, unknown>;
  dynamic_variables?: Record<string, unknown>;

  call_cost?: CallCost;
  latency?: Latency;
  llm_token_usage?: { values?: number[]; average?: number; num_requests?: number };

  is_scrubbed: boolean;
  raw: Record<string, unknown>;
};

export type ListCallsResponse = {
  items: Call[];
  pagination_key?: string;
  has_more?: boolean;
};

export type AgentSummary = {
  agent_id: string;
  agent_name?: string;
  voice_name?: string;
  voice_avatar_url?: string;
  channel?: string;
  response_engine_type?: string;
};

function getApiKey(): string {
  const key = process.env.RETELL_API_KEY;
  if (!key) {
    throw new Error(
      "RETELL_API_KEY is not set. Add it to the repo-root .env or web/.env.local."
    );
  }
  return key.trim();
}

export async function retellFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${RETELL_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Retell ${path} failed (${res.status}): ${body}`);
  }
  return (await res.json()) as T;
}

function pick<T>(raw: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const k of keys) {
    if (raw[k] !== undefined && raw[k] !== null) return raw[k] as T;
  }
  return undefined;
}

/**
 * Collapse the `scrubbed_*` field variants onto canonical names so the rest of
 * the app only ever deals with one shape.
 */
export function normalizeCall(raw: Record<string, unknown>): Call {
  const isScrubbed =
    raw.scrubbed_call_analysis !== undefined ||
    raw.scrubbed_transcript_with_tool_calls !== undefined ||
    raw.scrubbed_recording_url !== undefined ||
    raw.data_storage_setting === "everything_except_pii";

  return {
    call_id: raw.call_id as string,
    call_type: pick(raw, "call_type"),
    agent_id: pick(raw, "agent_id"),
    agent_version: pick(raw, "agent_version"),
    agent_name: pick(raw, "agent_name"),
    call_status: pick(raw, "call_status"),
    start_timestamp: pick(raw, "start_timestamp"),
    end_timestamp: pick(raw, "end_timestamp"),
    duration_ms: pick(raw, "duration_ms"),
    direction: pick(raw, "direction"),
    from_number: pick(raw, "from_number"),
    to_number: pick(raw, "to_number"),
    disconnection_reason: pick(raw, "disconnection_reason"),
    data_storage_setting: pick(raw, "data_storage_setting"),

    recording_url: pick(raw, "scrubbed_recording_url", "recording_url"),
    recording_multi_channel_url: pick(
      raw,
      "scrubbed_recording_multi_channel_url",
      "recording_multi_channel_url"
    ),
    public_log_url: pick(raw, "scrubbed_public_log_url", "public_log_url"),

    transcript_with_tool_calls: pick(
      raw,
      "scrubbed_transcript_with_tool_calls",
      "transcript_with_tool_calls"
    ),
    call_analysis: pick(raw, "scrubbed_call_analysis", "call_analysis"),
    collected_dynamic_variables: pick(
      raw,
      "scrubbed_collected_dynamic_variables",
      "collected_dynamic_variables"
    ),
    dynamic_variables: pick(
      raw,
      "scrubbed_retell_llm_dynamic_variables",
      "retell_llm_dynamic_variables"
    ),

    call_cost: pick(raw, "call_cost"),
    latency: pick(raw, "latency"),
    llm_token_usage: pick(raw, "llm_token_usage"),

    is_scrubbed: isScrubbed,
    raw,
  };
}
