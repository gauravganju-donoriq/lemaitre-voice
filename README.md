# LeMaitre Voice - Call Review UI

A small Next.js console that shows, for each Retell voice-agent call, exactly
what data the agent produces: the AI summary, the extracted intake record, the
transcript synced to the recording, the flow path the caller took, and the raw
post-call payload.

It reads **live** data from the Retell API. The API key never reaches the
browser - only Next.js route handlers talk to Retell.

## Running

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000.

### The API key

`next.config.ts` loads the repo-root `.env` (one directory up), so the existing
`RETELL_API_KEY` there is reused - no duplication. To override locally, create
`web/.env.local`:

```
RETELL_API_KEY=key_...
```

Both `.env` and `web/.env.local` are gitignored.

## How the data flows

```
Browser (React) --/api/*--> Next route handlers --Bearer key--> api.retellai.com
Browser --audio src--> CloudFront recording.wav (public, ranged)
```

- `POST /api/calls` -> Retell `POST /v3/list-calls` (agent + direction filters,
  cursor pagination). List rows carry summary/cost/latency but **no transcript**.
- `GET /api/calls/[callId]` -> Retell `GET /v2/get-call/{id}` for the full record
  including the transcript.
- `GET /api/agents` -> Retell `POST /v2/list-agents` for the filter dropdown.

### Scrubbed vs. unscrubbed

Agents running `data_storage_setting: "everything_except_pii"` return
`scrubbed_call_analysis`, `scrubbed_transcript_with_tool_calls`,
`scrubbed_recording_url`, etc. `lib/retell.ts`'s `normalizeCall()` collapses those
onto the canonical field names, so the UI renders both shapes identically and
shows a "PII scrubbed" badge when relevant.

## What each panel maps to

| Panel | Component | API fields |
|-------|-----------|------------|
| Header | `CallHeader` | `agent_name`, `call_id`, timestamps, `duration_ms`, `direction`, `from/to_number`, `disconnection_reason`, `call_cost.combined_cost`, `latency.*.p50` |
| Summary | `SummaryPanel` | `call_analysis.call_summary`, `call_successful`, `user_sentiment`, `in_voicemail`, `custom_analysis_data.screener_briefing` |
| Extracted record | `ExtractedRecord` | `call_analysis.custom_analysis_data.*` grouped via `lib/analysisFields.ts` (unknown keys fall to "Other") |
| Recording | `RecordingPlayer` | `recording_url` (public CloudFront WAV) |
| Transcript | `TranscriptView` | `transcript_with_tool_calls[]` - agent/user turns with word timings, `node_transition` markers |
| Flow path | `FlowPath` | the `node_transition` entries (`new_node_name`, `time_sec`) |
| Raw payload | `RawPayload` | the entire `get-call` response (`call.raw`) |

The transcript, recording, and flow path are cross-linked: clicking a transcript
turn or a flow step seeks the audio, and the transcript highlights the active
turn and word as the recording plays.
