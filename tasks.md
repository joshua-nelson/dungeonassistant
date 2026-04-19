# DM Copilot Implementation Tasks

## Current Status

### Implemented
- UI shell and fluid DM layout in Next.js 15/Tailwind/Zustand, including exploration, roleplay, and combat phase switching.
- Supabase auth flow with `/login`, `/auth/callback`, session-refresh middleware, and authenticated page protection.
- Campaign create/select flow with active-campaign cookie selection.
- Character CRUD for PCs/NPCs, with party data wired into the status strip and live session shell.
- Session history flow with start, end, title, and phase updates, plus active-session landing behavior.
- Manual session notes route with autosave.
- Manual encounter tracker with initiative setup, drag reorder, HP updates, conditions, concentration, persistence, and encounter end handling.
- Supabase schema and generated types through `003_encounter_status.sql`, including the core Phase 1/2/3/4 tables described in the design document.
- SRD seeding script and an authenticated rules search route.
- Anthropic helper scaffolding in `lib/ai.ts` plus UI-level proactivity and token-budget primitives.

### Partial / Scaffolded
- Rules lookup exists, but it is still a basic `ilike` search over `rules_chunks`; it does not yet do hybrid retrieval, citations, caching, or Haiku-backed answer generation.
- Transcript and scene context panels render stored data, but there is no live audio ingest, Realtime subscription, speaker resolution, or flagging pipeline.
- Notes, recent events, token budget, and proactivity controls appear in the UI, but there is no real budget accounting, gating engine, or proactive suggestion delivery.
- `events`, `memory_chunks`, `proper_nouns`, `npc_agents`, `relationships`, `handouts`, `rules_chunks` vector fields, and `transcript_segments.gate_flags` exist in schema/types but are not wired into end-user workflows.
- `lib/ai.ts` provides stream and batch helpers, but no shipped user flow currently performs the planned Claude batch/stream orchestration.
- Navigation and panel placeholders exist for locations, factions, events, handouts, NPC agent behavior, and quick actions, but those surfaces are not functional product flows yet.

### Missing
- Discord bot service, browser mic mode, Deepgram streaming STT, speaker diarization/resolution, and live transcript sync.
- Voyage embedding, hybrid retrieval, reranking, Redis retrieval cache, Inngest orchestration, contradiction detection, and live suggestion pipelines.
- NPC agent profile editor, approval chat, whisper controls, scoped knowledge enforcement, and ElevenLabs voice playback.
- `/prep` assistant workflows, foreshadowing tracker, and prep-time content generation.
- Handout management, on-the-fly image generation, and player-facing reveal flows.
- `/player` route with scoped auth and live synced read-only state.
- Session recap generation in bullet and narrative modes.
- Multi-campaign dashboard, usage metering, Stripe billing, import tools, and system-agnostic support.

## Verification Baseline
- Verified `npm run lint` passes on 2026-04-19.
- Verified `npm run build` passes on 2026-04-19.
- No dedicated automated test runner is configured yet; current feature work relies on focused lint/build plus manual browser validation.

## Cross-Cutting Hardening
- [ ] Add shared server-side validation for all server actions and API routes so campaign, character, session, encounter, and future AI inputs are normalized and rejected safely before writes; blocks later feature expansion; verify invalid payloads fail with typed errors and no partial DB mutations.
- [ ] Standardize ownership checks in one reusable authorization layer instead of mixing cookie selection with repeated per-action lookups; blocks safe expansion into transcript, player view, and async workers; verify unauthorized users cannot mutate or read another DM's campaign-scoped data.
- [ ] Make cookie handling explicit and secure for campaign/session selection, including documented lifetime, same-site policy, and trusted write points; prevents state confusion and cross-surface drift; verify sign-in, sign-out, campaign switching, and stale-cookie recovery manually.
- [ ] Add environment validation at startup/build for Supabase, Anthropic, and future Deepgram/Voyage/ElevenLabs/Redis/Inngest keys so misconfiguration fails early; blocks reliable deployment of later phases; verify missing env vars fail fast with actionable errors.
- [ ] Add a practical automated verification stack for this repo, including at least focused integration coverage for auth/session mutations and Playwright smoke flows for core DM UX; best-practice prerequisite for later phases; verify tests run locally and catch a representative invalid-input path.
- [ ] Define typed integration contracts for inbound transcript/audio payloads, Realtime events, async worker jobs, and external bot callbacks before multiple services exist; blocks Phases 2-5; security note: validate every external payload against versioned schemas; verify malformed contract fixtures are rejected.
- [ ] Add rate limiting, retries, idempotency keys, and structured failure logging around all external AI/media integrations before they become user-facing; blocks cost-safe live features; verify duplicate event delivery does not double-write DB state and transient failures surface useful logs.
- [ ] Enforce the architectural rule that Postgres remains the source of truth and LLM outputs stay advisory until validated and applied server-side; blocks memory, NPC, prep, and recap work from mutating canonical state unsafely; verify new AI flows write structured tool outputs only.
- [ ] Document least-privilege boundaries for service-role keys, bot credentials, and media providers so browser/client paths never gain privileged secrets; blocks Discord, seeding, and async worker rollout; verify runtime bundles contain only public keys.
- [ ] Add a cross-cutting verification gate for every milestone: run `npm run lint` and `npm run build`, apply relevant migrations cleanly, validate auth/RLS for new tables, and manually exercise the affected DM flow before marking a phase complete.

## Phase 1 Completion
- [ ] Upgrade session lifecycle to track real `token_budget_used` from server-side AI work and expose batch-summary/job status in session history and live UI; depends on hardening and env validation; verify budget values change only from validated server paths and session end queues summary work once.
- [ ] Expand the manual combat tracker to design-doc parity with round-linked timers, monster stat block support, DM-only secret monster controls, and better encounter persistence/resume behavior; depends on structured encounter data rules; verify a saved combat resumes correctly after refresh with hidden monster data still DM-only.
- [ ] Add a first-class events workflow so DMs can create, edit, and review decisions, NPC meets, loot, foreshadowing, and quest updates rather than only rendering recent rows; depends on shared validation/auth; verify event CRUD updates scene context and persists correctly.
- [ ] Upgrade `/api/rules/search` from simple keyword search to hybrid retrieval with SRD-only provenance, citations, and Haiku-backed short answers over top results; depends on rules ingest improvements and AI hardening; verify returned answers cite the exact SRD section used.
- [ ] Improve the SRD ingest path so `rules_chunks` gets reproducible provenance, populated `fts`, optional embeddings, and resumable seed/reseed behavior; blocks reliable rules retrieval; copyright note: keep ingestion SRD-only unless licensing is confirmed; verify a dry run and a seeded run produce stable chunk counts.
- [ ] Implement post-session summary generation through Claude Batch API and store the structured result in `sessions.summary_json` plus linked `events`/memory seeds where appropriate; depends on env validation and AI output discipline; verify ending a session produces a recoverable summary job and stored structured output.
- [ ] Bring Phase 1 verification to a release gate: run lint/build, confirm migrations apply in order, validate campaign/session/character/encounter RLS, and manually test campaign creation, session lifecycle, notes, combat, and rules lookup.

## Phase 2 The Scribe
- [ ] Define and implement the transcript ingest contract for both Discord voice and in-person browser mic capture, including speaker identity mapping and session association; depends on shared contracts and auth hardening; verify sample payloads from both sources create valid `transcript_segments`.
- [ ] Build browser mic mode for in-person sessions with explicit record controls, consent-aware UX, and secure upload/stream handling; depends on ingest contract; verify the DM can start, stop, and recover a local session without orphaned transcript rows.
- [ ] Create the Discord bot service and bridge so voice-channel audio can be captured, associated to campaigns/sessions, and forwarded into the app safely; depends on secret-boundary documentation and contract work; verify only authorized guild/channel mappings can ingest transcript data.
- [ ] Integrate Deepgram streaming STT with diarization and persist resolved transcript segments incrementally; depends on ingest contract and env validation; verify multi-speaker test audio yields ordered segments with timing metadata.
- [ ] Wire Supabase Realtime into the transcript panel so new segments appear live in the DM UI instead of only on page load; depends on transcript ingestion; verify newly created segments stream into an already-open session without refresh.
- [ ] Add one-click transcript annotation and DM correction flows so flags and corrections become first-class data in `transcript_segments.annotations`; depends on live transcript UI; verify annotations persist and re-render after refresh.
- [ ] Implement Gate 1 free pattern matching over `proper_nouns` and rule-shape keywords to classify transcript segments before any model call; depends on transcript ingest and schema parity; verify most short/non-trigger segments are skipped without model usage.
- [ ] Implement Gate 2 Haiku classification to populate `gate_flags` only for Gate 1 candidates, with cached prompts and typed outputs; depends on Gate 1 and AI hardening; verify classifier results are structured, stored, and replay-safe.
- [ ] Add batched event extraction from transcript buffers into `events`, with idempotent worker behavior and provenance back to source segments; depends on Gate 2 and contract/idempotency work; verify duplicate worker runs do not create duplicate extracted events.
- [ ] Bring Phase 2 verification to a release gate: run lint/build, confirm transcript/event schema and policies work under auth, test live transcript sync manually, and validate a full ingest path from audio input to annotated transcript/event rows.

## Phase 3 Memory and Suggestions
- [ ] Implement the Voyage embedding pipeline for transcript chunks, session summaries, flagged events, NPC profiles, locations, and handouts, with model version tagging in `memory_chunks`; depends on Phase 2 transcript/events and env validation; verify new artifacts create the correct chunk and embedding records once.
- [ ] Build hybrid retrieval that combines structured lookups, pgvector search, Postgres FTS, and reciprocal rank fusion, with reranking for high-stakes queries; depends on populated embeddings and rules ingest; verify known callback queries return both exact and semantic hits with stable ordering.
- [ ] Add Redis retrieval caching with short scene TTLs so repeated entity/topic lookups do not rerun expensive search unnecessarily; depends on hybrid retrieval and env validation; verify repeated requests within TTL hit cache and refresh appropriately.
- [ ] Introduce Inngest orchestration for transcript fan-out, summarization, embedding, extraction, reranking, and later recap/decay work; depends on contract and idempotency groundwork; verify workers can replay safely after retries without duplicate state.
- [ ] Implement the three-tier context builder for working memory, structured session summaries, and retrieved long-term memory so later AI features consume bounded, deterministic context; depends on embeddings and summaries; verify context assembly stays within configured limits and reflects latest encounter/session state.
- [ ] Build the proactivity engine with real session budget tracking, configurable levels 0-3, debounce behavior, and graceful downgrade when proactive spend crosses thresholds; depends on budget accounting and retrieval; verify proactive work stops or downgrades without blocking explicit DM requests.
- [ ] Deliver live suggestion cards via Realtime, backed by retrieved context rather than hardcoded placeholders, and persist dismissals/approval metadata as needed; depends on proactivity engine and transcript fan-out; verify relevant suggestions appear in-session and dismissed suggestions stay suppressed.
- [ ] Implement narrow-trigger contradiction detection for DM factual claims about known entities, with evidence and citations rather than freeform warnings; depends on retrieval, reranking, and structured entity data; verify a seeded contradiction test yields a traceable warning while player speculation does not.
- [ ] Build the relationship/faction tracker on top of extracted events and curated edits so `relationships` becomes a usable campaign graph instead of schema-only state; depends on event extraction; verify relationship updates surface in DM workflows and persist rationales.
- [ ] Bring Phase 3 verification to a release gate: run lint/build, confirm vector/FTS migrations and RLS behavior, validate retrieval accuracy and cache behavior manually, and test suggestion/contradiction flows end to end.

## Phase 4 NPC Agents
- [ ] Build an NPC profile editor that wires `characters` to `npc_agents`, including personality, goals, secrets, speech style, and explicit knowledge scope controls; depends on schema parity and validation/auth hardening; verify only DM-owned NPCs can be edited and saved.
- [ ] Implement the DM approval chat loop for NPC dialogue proposals, including approve, edit, reject, and regenerate actions with structured audit data; depends on retrieval/context builder and AI hardening; verify no NPC response reaches players without DM mediation.
- [ ] Add a private whisper channel so the DM can steer an NPC mid-scene without rewriting the whole profile; depends on the approval loop; verify whisper instructions affect only subsequent proposals for that NPC.
- [ ] Enforce scoped knowledge retrieval so an NPC only receives lore, events, and relationship context inside its configured knowledge boundaries; depends on retrieval and NPC profile data; verify an NPC cannot reference secrets outside its scope in controlled tests.
- [ ] Integrate ElevenLabs TTS and the Discord/local playback bridge for approved NPC lines, with fallback text-only operation when audio is unavailable; depends on the Discord bridge contract and secret handling; verify first approved lines play back only after approval and failures do not lose dialogue text.
- [ ] Bring Phase 4 verification to a release gate: run lint/build, confirm NPC-related schema/policies, manually test edit-whisper-approve-playback flows, and validate that scoped-knowledge guardrails hold under adversarial prompts.

## Phase 5 Prep and Polish
- [ ] Define and build the `/prep` route contract so prep-time generation, lore browsing, and artifact creation are clearly separated from live-session flows; depends on shared route/job contracts and retrieval; verify prep work can run without mutating live-session state accidentally.
- [ ] Implement the prep assistant for NPCs, encounters, rumors, locations, and loot, with generated outputs written into structured tables or draft artifacts rather than only freeform text; depends on retrieval/context builder and AI output discipline; verify accepted prep artifacts become reusable campaign data.
- [ ] Build the foreshadowing tracker and periodic decay scan workflow so unresolved narrative seeds can be surfaced during prep or session review; depends on `events` and async orchestration; verify stale foreshadowing items are detected without duplicating active threads.
- [ ] Build handout management and reveal flows over `handouts`, including upload, storage, reveal timing, and DM-only previews; depends on storage/security boundaries and player-view contracts; verify unrevealed handouts remain private and revealed handouts sync to the correct audience.
- [ ] Add on-the-fly image generation for eligible prep/handout use cases with explicit provider boundaries and artifact review before reveal; depends on handout workflow and rate limiting; verify generated assets are stored and revealed only after DM approval.
- [ ] Implement the `/player` route with scoped auth/read permissions, current initiative visibility, and handout/session state synced from canonical DM-side data; depends on Realtime contracts and auth hardening; verify players cannot access DM-only notes, hidden monster state, or unrevealed content.
- [ ] Build session recap generation in bullet and narrative modes, using structured session data plus retrieved context and clear provenance for review/share; depends on summaries, retrieval, and batch orchestration; verify both recap modes produce reusable outputs linked to the correct session.
- [ ] Bring Phase 5 verification to a release gate: run lint/build, confirm new storage/auth policies and migrations, manually validate prep-handout-player flows, and verify recap outputs stay scoped to the selected campaign/session.

## Phase 6 Scale and Monetization
- [ ] Build a true multi-campaign dashboard so a DM can view, switch, and monitor multiple campaigns without relying on a single active-campaign cookie as the only organizer; depends on auth/ownership standardization; verify switching campaigns never leaks data across contexts.
- [ ] Implement usage metering for AI, storage, and media costs using the existing budget concepts as the foundation for user-visible spend controls and later billing; depends on reliable token/accounting instrumentation; verify meter totals match audited request logs.
- [ ] Add Stripe subscription tiers and enforcement keyed to measured usage and proactive-budget limits rather than optimistic estimates; depends on usage metering and secret-boundary hardening; verify plan changes affect limits without breaking in-flight sessions.
- [ ] Build import tools for supported external sources, with explicit IP/licensing review and source-specific validation before any content enters canonical tables; depends on validation and copyright guardrails; verify unsupported or unlicensed content is rejected safely.
- [ ] Generalize system assumptions so D&D 5e-specific rules, character fields, and prep flows can be extended to other systems without breaking the current SRD-first app; depends on stable core data boundaries; verify D&D behavior remains intact while a second ruleset can be modeled behind feature flags.
- [ ] Bring Phase 6 verification to a release gate: run lint/build, validate billing/auth/storage changes under RLS and permission checks, manually test campaign switching and limit enforcement, and confirm import/licensing guardrails behave as documented.
