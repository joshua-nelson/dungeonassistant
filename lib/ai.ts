import Anthropic from "@anthropic-ai/sdk";

// ── Model constants ────────────────────────────────────────────────────────
// Always reference these; never hardcode model strings inline.
//
// Routing guidance (Design Doc §10.1):
//   HAIKU  (~70%) — Gate 2 classifier, event extraction, rules Q&A,
//                   memory hint cards, rolling scene summarization
//   SONNET (~25%) — NPC dialogue, proactive suggestions, contradiction
//                   detection, post-session summary (via Batch API)
//   OPUS   ( ~5%) — Narrative recaps (Batch API only), villain monologues
//                   (explicit DM opt-in). Note: Opus 4.7 uses a new
//                   tokenizer — up to 35% more tokens for the same text
//                   vs 4.6. Only reach for it when quality is clearly
//                   differentiated.
export const HAIKU  = "claude-haiku-4-5-20251001" as const;
export const SONNET = "claude-sonnet-4-6" as const;
export const OPUS   = "claude-opus-4-7" as const;

export type ModelId = typeof HAIKU | typeof SONNET | typeof OPUS;

// ── max_tokens caps per feature (Design Doc §10.3) ────────────────────────
// Output tokens cost ~5× input tokens — cap aggressively.
export const MAX_TOKENS = {
  classifier:      100,
  hint_card:       200,
  rules_answer:    300,
  npc_dialogue:    400,
  event_extract:   500,
  scene_summary:   600,
  session_summary: 2000,
  narrative_recap: 2000,
} as const;

// ── Prompt cache helpers ───────────────────────────────────────────────────
// Prompt layers must be assembled stable → volatile so Anthropic's cache
// checkpoints land reliably (Design Doc §10.2):
//
//   [static]   system prompt, schemas, safety rules, SRD snippets  (1-hr TTL)
//   [campaign] campaign bible, PC sheets, top-20 NPCs               (5-min TTL)
//   [session]  retrieved memory chunks, current encounter state      (5-min TTL)
//   [volatile] last 20 transcript segments + specific trigger        (never cached)
//
// Mark the LAST block in each stable group with cache_control so the
// checkpoint is placed correctly.

export function cached(text: string): Anthropic.TextBlockParam {
  return { type: "text", text, cache_control: { type: "ephemeral" } };
}

export function plain(text: string): Anthropic.TextBlockParam {
  return { type: "text", text };
}

// ── Streaming call ─────────────────────────────────────────────────────────
// Use for everything the DM sees live (NPC dialogue, hint cards, rules Q&A).

export interface StreamOptions {
  model: ModelId;
  system: Anthropic.TextBlockParam[];  // ordered: static → campaign → session
  messages: Anthropic.MessageParam[];
  maxTokens: number;
}

export function streamCompletion(opts: StreamOptions) {
  return client().messages.stream({
    model: opts.model,
    max_tokens: opts.maxTokens,
    system: opts.system,
    messages: opts.messages,
  });
}

// ── Sync call ──────────────────────────────────────────────────────────────
// Use in server actions where you need the complete response before returning.

export function callClaude(opts: StreamOptions) {
  return client().messages.create({
    model: opts.model,
    max_tokens: opts.maxTokens,
    system: opts.system,
    messages: opts.messages,
  });
}

// ── Batch API ──────────────────────────────────────────────────────────────
// 50% off input cost; results are async (minutes to hours).
// Use for: post-session summaries, nightly foreshadowing decay, weekly recaps.

export interface BatchRequest {
  customId: string;
  model: ModelId;
  system: Anthropic.TextBlockParam[];
  messages: Anthropic.MessageParam[];
  maxTokens: number;
}

export function createBatchJob(requests: BatchRequest[]) {
  return client().beta.messages.batches.create({
    requests: requests.map((r) => ({
      custom_id: r.customId,
      params: {
        model: r.model,
        max_tokens: r.maxTokens,
        system: r.system,
        messages: r.messages,
      },
    })),
  });
}

export function getBatchJob(batchId: string) {
  return client().beta.messages.batches.retrieve(batchId);
}

export async function streamBatchResults(batchId: string) {
  return client().beta.messages.batches.results(batchId);
}

// ── Lazy singleton ─────────────────────────────────────────────────────────
// Instantiated on first use so Next.js doesn't blow up on import in
// environments where ANTHROPIC_API_KEY isn't set (e.g. during static build).

let _client: Anthropic | null = null;

function client(): Anthropic {
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}
