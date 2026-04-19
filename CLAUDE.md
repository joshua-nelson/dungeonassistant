# DM Copilot — Claude Code Project Guide

## Project Overview

**DM Copilot** is a web application that assists a human Dungeon Master running a D&D 5e game. It handles cognitive overhead during play: live transcription, campaign memory, continuity checking, NPC agent roleplay, combat tracking, and rules lookup. The human DM remains the creative lead — all AI output is reviewed before reaching the table.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v3 + custom CSS variables (oklch color space) |
| State | Zustand v5 (client-side) |
| Database | Supabase (Postgres + pgvector + Realtime) |
| Auth | Supabase Auth |
| LLM routing | Claude API — Haiku 4.5 (~70%), Sonnet 4.6 (~25%), Opus 4.7 via Batch (~5%) |
| Embeddings | Voyage AI — voyage-3-lite (transcript chunks), voyage-3-large + reranker (high-stakes) |
| Async jobs | Inngest — fan-out/fan-in LLM workflows, retries, observability *(Phase 3)* |
| Cache / queues | Upstash Redis — retrieval cache (3-min TTL), rate limits, concurrency tracking *(Phase 3)* |
| DnD UI | dnd-kit — drag-and-drop initiative order and panel rearrangement |
| STT | Deepgram (streaming, speaker diarization) |
| TTS | ElevenLabs (streaming, per-NPC voice) |
| Image gen | Flux via fal.ai or Replicate |
| File storage | Cloudflare R2 |
| Discord bot | discord.js (separate Railway service) |
| Deploy | Vercel (web app), Railway (Discord bot) |
| Monitoring | Sentry (errors), PostHog (analytics) |

## Dev Commands

```bash
npm run dev      # Start dev server with Turbopack hot reload (http://localhost:3000)
npm run build    # Production build
npm run lint     # ESLint
```

> **Note:** `NEXT_TELEMETRY_DISABLED=1` is baked into all npm scripts to prevent network hangs in restricted environments.

## Project Structure

```
/workspaces/DungeonAssistant/
├── app/
│   ├── globals.css          # CSS custom properties (design tokens) + Tailwind base
│   ├── layout.tsx           # Root layout — loads Inter, JetBrains Mono, Instrument Serif
│   └── page.tsx             # Entry point → <SessionScreen />
├── components/
│   ├── ui/
│   │   ├── btn.tsx          # <Btn> — default / primary / ghost variants
│   │   ├── chip.tsx         # <Chip> — small action/tag button
│   │   └── panel.tsx        # <Panel>, <PanelHead>, <PanelBody>
│   ├── SessionScreen.tsx    # Root grid layout; drives column counts per phase
│   ├── Topbar.tsx           # Brand, ⌘K command bar, recording pill (live timer), players pill
│   ├── NavRail.tsx          # Campaign card, session/campaign nav, proactivity slider
│   ├── PhaseSwitch.tsx      # Exploration / Roleplay / Combat tab switcher
│   ├── InitiativePanel.tsx  # Combat-only turn order (shown when phase=combat)
│   ├── Transcript.tsx       # Live session transcript with utterances + inline suggestion cards
│   ├── SuggestionCard.tsx   # Memory callback / continuity / hint cards (subtle/default/assertive)
│   ├── ContextColumn.tsx    # NPC agent (roleplay), scene notes, handouts, rules lookup
│   ├── StatusStrip.tsx      # Always-visible player HP/AC/conditions + quick actions
│   └── TweaksPanel.tsx      # Gear FAB + floating tweaks panel (phase + suggest mode)
├── store/
│   └── session.ts           # Zustand store: phase, suggestMode, tweaksOpen, timer, dismissals
├── types/
│   └── index.ts             # Shared TypeScript types (Phase, Player, Suggestion, etc.)
├── lib/
│   ├── utils.ts             # cn() (clsx + tailwind-merge), formatTime()
│   └── ai.ts                # Claude API: model constants, cached(), streamCompletion(), createBatchJob()
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql   # profiles, campaigns, sessions, characters
│       └── 002_schema_v2.sql        # pgvector, encounters, transcript_segments, events, memory_chunks, rules_chunks, proper_nouns, npc_agents, relationships, handouts
├── index.html               # Static HTML prototype (reference only — not served by Next.js)
├── styles.css               # Static CSS prototype (reference only)
├── app.js                   # Static JS prototype (reference only)
└── CLAUDE.md                # This file
```

## Design System

### Color Tokens (CSS custom properties, oklch color space)

```css
/* Surfaces */
--bg-0: oklch(0.16 0.008 260)   /* darkest — page background */
--bg-1: oklch(0.19 0.009 260)   /* panels, cards */
--bg-2: oklch(0.22 0.010 260)   /* inputs, notes */
--bg-3: oklch(0.26 0.011 260)   /* hover states, active */

/* Text */
--ink-0: oklch(0.96 0.005 260)  /* primary / headings */
--ink-1: oklch(0.82 0.008 260)  /* body text */
--ink-2: oklch(0.62 0.010 260)  /* secondary */
--ink-3: oklch(0.48 0.010 260)  /* muted / labels */
--ink-4: oklch(0.38 0.010 260)  /* disabled / very muted */

/* Accent — ember/candle */
--accent: oklch(0.74 0.13 52)
--accent-soft: oklch(0.74 0.13 52 / 0.14)
--accent-line: oklch(0.74 0.13 52 / 0.35)

/* Status */
--ok:   oklch(0.74 0.13 155)    /* green */
--warn: oklch(0.80 0.13 85)     /* amber */
--bad:  oklch(0.66 0.15 20)     /* red */
--info: oklch(0.72 0.10 240)    /* blue */
```

### Typography

- **UI:** Inter (13px base, 1.45 line-height)
- **Monospace:** JetBrains Mono (timestamps, badges, code, mono labels)
- **Serif:** Instrument Serif (scene titles, NPC dialogue, approval cards)

### Layout Grid

```
[topbar — full width, 48px]
[nav 220px] [main — flex-1]
[status — full width, 56px]
```

Main body columns vary by phase:
- **Exploration:** `1fr 320px`
- **Roleplay:** `1fr 340px`
- **Combat:** `280px 1fr 280px` (initiative | transcript | context)

## Zustand Store (`store/session.ts`)

```ts
phase: Phase                     // "exploration" | "roleplay" | "combat"
suggestMode: SuggestMode         // "subtle" | "default" | "assertive"
tweaksOpen: boolean
sessionSeconds: number           // ticks every second via useEffect in Topbar
dismissedSuggestions: Set<string>

setPhase(phase)
setSuggestMode(mode)
setTweaksOpen(open)
toggleTweaks()
tickTimer()
dismissSuggestion(id)
```

## Phase Behavior

| Phase | Initiative panel | Context column | NPC Agent panel | Handouts/Rules |
|-------|-----------------|----------------|-----------------|----------------|
| Exploration | hidden | shown (320px) | hidden | shown |
| Roleplay | hidden | shown (340px) | shown | hidden |
| Combat | shown (280px) | shown (280px) | hidden | shown |

## Suggestion Card Modes

| Mode | Visual | Actions |
|------|--------|---------|
| subtle | Hairline left border, no background, smaller text | Hidden |
| default | Card with bg-1 background | Shown |
| assertive | Gradient border + glow + proposed dialogue quote block | Shown |

## Phased Roadmap (from design doc)

### ✅ Phase 1a — UI Prototype (DONE)
- Static HTML/CSS/JS prototype in `index.html` / `styles.css` / `app.js`
- Pixel-perfect match to design spec

### ✅ Phase 1b — Next.js Foundation (DONE)
- Next.js 15 + TypeScript + Tailwind + Zustand
- All UI ported into React components
- Phase switching, suggestion modes, tweaks panel all functional
- Build compiles cleanly (`npm run build`)

### 🔲 Phase 1c — Foundations (MVP backend)
- [x] Supabase project setup + env vars (`.env.local`)
- [x] DB schema: `users`, `campaigns`, `sessions`, `characters` tables (`supabase/migrations/001_initial_schema.sql`)
- [x] Supabase Auth middleware (DM role) — login/signup at `/login`, session refresh in `middleware.ts`
- [x] Campaign create/list/switch UI (`/campaigns`)
- [x] Character sheet form (stats, HP, AC, ability scores) + CRUD via server actions (`/characters`)
- [x] Real party data wired into `StatusStrip` and `NavRail`
- [ ] Session lifecycle: start → active → ended (with `token_budget_used` tracking)
- [ ] Manual combat tracker using `encounters` table — initiative order, HP/conditions, round counter (dnd-kit for drag reorder)
- [ ] Manual session notes editor
- [ ] SRD 5.1 corpus seeded into `rules_chunks` + hybrid search (tsvector + pgvector via Voyage AI)
- [ ] Rules search API (`/api/rules/search`) — Haiku 4.5 for Q&A, cached SRD context
- [ ] Post-session Claude summary — **Sonnet 4.6 via Batch API** (not Opus; 50% off; async)
- [ ] Prompt cache layer structure in place (`lib/ai.ts`) ✅

### 🔲 Phase 2 — The Scribe
- [ ] Discord bot service (discord.js on Railway)
- [ ] Deepgram streaming STT with speaker diarization
- [ ] Supabase Realtime → live transcript panel
- [ ] In-person browser mic mode
- [ ] One-click utterance flagging (event types, stored in `transcript_segments.annotations`)
- [ ] Gate 1 pattern matching against `proper_nouns` table
- [ ] Gate 2 classifier (Haiku 4.5, cached prompt → `gate_flags` column)
- [ ] Automated event extraction (Haiku 4.5, batched every ~30s)

### 🔲 Phase 3 — Memory & Suggestions
- [ ] **Voyage AI** embedding pipeline — voyage-3-lite for transcript chunks, voyage-3-large for summaries/events/NPCs
- [ ] Hybrid retrieval: pgvector semantic + Postgres tsvector + RRF merge + Voyage reranker
- [ ] **Upstash Redis** retrieval cache (3-min scene TTL)
- [ ] **Inngest** orchestration — fan-out workflows, retries, observability
- [ ] Three-tier context: working memory + session summaries + semantic retrieval
- [ ] Proactivity engine with session token budget tracking (level 0–3)
- [ ] Live suggestion cards via Supabase Realtime
- [ ] Contradiction detection (Sonnet 4.6, narrow trigger: DM speaker + known entity + factual claim)
- [ ] Relationship/faction tracker (`relationships` table)

### 🔲 Phase 4 — NPC Agents
- [ ] NPC profile editor (`npc_agents` table)
- [ ] Agent dialogue loop (whisper → Claude → approval card)
- [ ] ElevenLabs TTS → Discord bot playback
- [ ] Scoped knowledge enforcement

### 🔲 Phase 5 — Prep & Polish
- [ ] Prep assistant (`/prep` route, Opus 4.7)
- [ ] Foreshadowing tracker
- [ ] Handouts + Flux image generation
- [ ] Player-facing view (`/player` route, scoped auth)
- [ ] Session recap generator (bullet + narrative modes)

### 🔲 Phase 6 — Scale & Monetization
- [ ] Multi-campaign dashboard
- [ ] Usage metering + Stripe subscriptions
- [ ] D&D Beyond / Roll20 import tools
- [ ] System-agnostic extensions (PF2e, Daggerheart)

## AI Model Routing

Full matrix — always use `HAIKU`, `SONNET`, `OPUS` constants from `lib/ai.ts`. Never hardcode model strings.

| Feature | Model | Rationale |
|---|---|---|
| Gate 2 classifier | Haiku 4.5 | Tiny cached prompt, structured output, very high volume |
| Event extraction (batched) | Haiku 4.5 | Structured output on buffered transcript chunks |
| Rules lookup Q&A | Haiku 4.5 | Simple retrieval + short answer; SRD context cached |
| Memory hint cards | Haiku 4.5 | Condense top-k retrieved chunks |
| Rolling scene summarization | Haiku 4.5 | Compress older raw transcript to summary |
| NPC agent dialogue | Sonnet 4.6 | Nuance and personality matter; lines are short |
| Proactive suggestions (lvl 2–3) | Sonnet 4.6 | Strong narrative comprehension needed |
| Contradiction detection | Sonnet 4.6 | Subtle reasoning, but narrowly triggered |
| Post-session summary | Sonnet 4.6 via **Batch API** | Async — 50% off; quality matters |
| Prep assistant | Sonnet 4.6 | Mostly async; quality matters |
| Narrative recap ("previously on…") | Opus 4.7 via **Batch API** | Low volume, quality critical |
| Villain monologues | Opus 4.7 | Explicit DM opt-in only |
| All embeddings | **Voyage AI** | Dedicated model, ~50× cheaper than LLM |

Distribution target: ~70% Haiku, ~25% Sonnet, ~5% Opus.

> **Opus 4.7 tokenizer note:** Opus 4.7 uses a new tokenizer that generates up to 35% more tokens for the same text vs 4.6. Only use it when quality is clearly differentiated.

## Prompt Cache Architecture

Every in-session prompt is assembled in this order (stable → volatile). This ensures Anthropic's cache checkpoints land reliably. See `cached()` / `plain()` in `lib/ai.ts`.

| Layer | Cache TTL | Contents |
|---|---|---|
| Static | 1 hour | System prompt, output schemas, safety rules, SRD snippets |
| Campaign | 5 min | Campaign bible, PC character sheets, top-20 NPCs |
| Session | 5 min | Top-k retrieved memory chunks, current encounter state |
| Volatile | Never | Last 20 transcript segments + specific trigger |

Cache reads cost ~10% of standard input rate. Campaign + session layers are ~85–90% of each prompt, dropping effective Sonnet input cost from $3/M → ~$0.40/M in practice.

**Rule:** establish `buildPrompt()` with these layers before writing the first `messages.create()` call. Retrofitting later means reworking every prompt.

## Check Gating (Three-Gate Filter)

Most transcript segments warrant no AI work. The gates prevent cost runaway.

- **Gate 1 — Pattern rules (free):** match against `proper_nouns` table + keyword sets. Eliminates ~70–80% of segments with zero tokens.
- **Gate 2 — Classifier call (~$0.0001):** one Haiku call with a cached prompt returns structured flags (`needs_rules_lookup`, `needs_memory_retrieval`, `needs_contradiction_check`, `combat_action_detected`, `roleplay_moment`). Results stored in `transcript_segments.gate_flags`.
- **Gate 3 — Actual check work:** only flagged checks run. Most segments that pass Gate 2 need 0–2 checks.

## Session Token Budget

Each session tracks `token_budget_used` (integer, in the `sessions` table). Proactive (ambient) work is capped per session by proactivity level; reactive (DM-triggered) work is never capped. At 80% of the proactive budget, the system downgrades to Subtle mode and notifies the DM.

## Key Architecture Decisions

1. **Discord as audio layer** — bot joins voice channel, captures per-user streams, forwards to Deepgram. Avoids building voice-call infrastructure. For in-person: browser mic via `MediaRecorder`.

2. **Canonical state vs. narrative** — HP, conditions, inventory live in DB tables (never LLM-sourced). LLM proposes state changes as structured tool-use JSON; server validates before applying.

3. **Three-tier memory** — working memory (last 20 segments) + session summaries + semantic pgvector retrieval injected into every in-session LLM call.

4. **DM approval gate** — all AI output (NPC dialogue, suggestions, state changes) is reviewed by the DM before reaching players. "The tool never surprises players directly."

5. **Cost controls** — Haiku 4.5 for ~70% of calls; Sonnet 4.6 for nuanced work; Opus 4.7 via Batch API only. Three-gate filter eliminates ~80% of potential AI work for free. Prompt caching cuts effective Sonnet input cost ~87%. Target: <$1/session at full feature use, <$2 at P95.

## Environment Variables (`.env.local`)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# Voyage AI (embeddings — Phase 3)
VOYAGE_API_KEY=

# Upstash Redis (retrieval cache — Phase 3)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Inngest (async orchestration — Phase 3)
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=

# Deepgram
DEEPGRAM_API_KEY=

# ElevenLabs
ELEVENLABS_API_KEY=

# Replicate / fal.ai (image gen)
REPLICATE_API_TOKEN=
FAL_API_KEY=

# Discord
DISCORD_BOT_TOKEN=
DISCORD_CLIENT_ID=
```

## MCP Servers

- **playwright** — `npx @playwright/mcp@latest` — browser automation for UI testing (registered in `~/.claude/settings.json`)

## Campaign Content (Prototype Data)

The prototype uses **Curse of Strahd, Session 14** as sample data:
- Location: Blood on the Vine Tavern, Village of Barovia
- Party: Elara (Paladin 6), Bram (Barbarian 5), Sable (Warlock 6), Kesh (Rogue 5)
- Key NPC: Ismark Kolyanovich (burgomaster's son)
- All sample content lives in component files as static data — will be replaced by DB queries in Phase 1c

## Important Notes

- `index.html`, `styles.css`, `app.js` in the root are the **static prototype** — kept for reference but not part of the Next.js app
- The `@/*` import alias maps to the project root (not `src/`)
- `NEXT_TELEMETRY_DISABLED=1` must be set for builds in network-restricted environments
- All CSS uses oklch color space — requires modern browsers (Chrome 111+, Firefox 113+, Safari 15.4+)
- Always use `<Link href="...">` from `next/link` for internal navigation — never plain `<a href="...">`, which causes full page reloads
