-- ============================================================
-- DM Copilot — Schema v2
-- Aligns with Design Document v0.2
-- Run after 001_initial_schema.sql
-- ============================================================

-- pgvector must be enabled before any vector columns can be added
create extension if not exists vector;

-- ------------------------------------------------------------
-- Alter: sessions — add phase, summary, token budget
-- ------------------------------------------------------------
alter table sessions
  add column if not exists phase text not null default 'exploration'
    check (phase in ('exploration', 'roleplay', 'combat')),
  add column if not exists summary_json jsonb,
  add column if not exists token_budget_used integer not null default 0;

-- ------------------------------------------------------------
-- Alter: characters — add type, voice, aliases, portrait
-- ------------------------------------------------------------
alter table characters
  add column if not exists type text not null default 'pc'
    check (type in ('pc', 'npc', 'monster')),
  add column if not exists voice_id text,
  add column if not exists aliases text[] not null default '{}',
  add column if not exists portrait_url text;

-- Backfill type from the existing boolean
update characters set type = 'npc' where is_npc = true;

-- ------------------------------------------------------------
-- Encounters (combat instances)
-- ------------------------------------------------------------
create table if not exists encounters (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  session_id      uuid not null references sessions(id) on delete cascade,
  round           integer not null default 1,
  active_turn_idx integer not null default 0,
  participants    jsonb not null default '[]'
  -- participants shape: [{ character_id, name, initiative, hp_current, hp_max, ac, conditions[], is_monster, is_active }]
);

-- ------------------------------------------------------------
-- Transcript segments
-- ------------------------------------------------------------
create table if not exists transcript_segments (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  session_id    uuid not null references sessions(id) on delete cascade,
  speaker_id    uuid references characters(id) on delete set null,
  speaker_label text,  -- raw label from Deepgram diarization before character resolution
  text          text not null,
  started_at    timestamptz not null default now(),
  duration_ms   integer,
  annotations   jsonb not null default '[]',
  -- null until Gate 2 runs; populated by the classifier worker
  gate_flags    jsonb
  -- gate_flags shape: { needs_rules_lookup, needs_memory_retrieval, memory_topic, needs_contradiction_check, combat_action_detected, roleplay_moment }
);

-- ------------------------------------------------------------
-- Events (DM-flagged or AI-extracted happenings)
-- ------------------------------------------------------------
create table if not exists events (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  session_id  uuid not null references sessions(id) on delete cascade,
  type        text not null
    check (type in ('decision', 'npc_met', 'loot', 'foreshadowing', 'secret', 'location_visit', 'quest_update')),
  summary     text not null,
  refs        jsonb not null default '[]',  -- [{ entity_type, entity_id }]
  session_ts  integer  -- seconds into the session when event occurred
);

-- ------------------------------------------------------------
-- Memory chunks (embedded text for semantic retrieval)
-- ------------------------------------------------------------
create table if not exists memory_chunks (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  source_type text not null
    check (source_type in ('transcript', 'summary', 'event', 'npc_profile', 'location', 'handout', 'lore')),
  source_id   uuid,
  text        text not null,
  summary     text,
  embedding   vector(1024),       -- voyage-3-large output dimension
  fts         tsvector,
  embed_model text not null default 'voyage-3-large'  -- version-tag each chunk for migration safety
);

-- ------------------------------------------------------------
-- Rules chunks (SRD 5.1 corpus — shared, no campaign FK)
-- ------------------------------------------------------------
create table if not exists rules_chunks (
  id          uuid primary key default gen_random_uuid(),
  section     text not null,
  subsection  text,
  text        text not null,
  embedding   vector(1024),
  fts         tsvector,
  embed_model text not null default 'voyage-3-large'
);

-- ------------------------------------------------------------
-- Proper nouns (Gate 1 pattern-match dictionary, per campaign)
-- ------------------------------------------------------------
create table if not exists proper_nouns (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  term        text not null,
  type        text not null
    check (type in ('npc', 'location', 'item', 'faction', 'spell', 'creature')),
  entity_id   uuid,  -- optional FK to characters or other tables
  unique (campaign_id, term)
);

-- ------------------------------------------------------------
-- NPC agents (extends characters with agent persona config)
-- ------------------------------------------------------------
create table if not exists npc_agents (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  character_id    uuid not null unique references characters(id) on delete cascade,
  personality     text,
  goals           text,
  secrets         text,
  knowledge_scope jsonb not null default '{}',  -- { known_npcs: [], known_locations: [], known_events: [] }
  speech_style    text,
  elevenlabs_voice_id text
);

-- ------------------------------------------------------------
-- Relationships (entity graph)
-- ------------------------------------------------------------
create table if not exists relationships (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  from_entity uuid not null,
  to_entity   uuid not null,
  kind        text not null
    check (kind in ('ally', 'enemy', 'neutral', 'romantic', 'mentor', 'rival', 'family', 'employer')),
  value       integer not null default 0 check (value between -100 and 100),
  rationale   text
);

-- ------------------------------------------------------------
-- Handouts (assets revealed to players)
-- ------------------------------------------------------------
create table if not exists handouts (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  type        text not null
    check (type in ('image', 'text', 'map', 'letter', 'vision')),
  title       text,
  url         text,    -- Cloudflare R2 URL for media assets
  content     text,    -- inline text for text/letter handouts
  revealed_at timestamptz
);

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------
create index if not exists idx_sessions_campaign_id        on sessions(campaign_id);
create index if not exists idx_characters_campaign_id      on characters(campaign_id);
create index if not exists idx_encounters_session_id       on encounters(session_id);
create index if not exists idx_transcript_segments_session on transcript_segments(session_id);
create index if not exists idx_transcript_segments_speaker on transcript_segments(speaker_id);
create index if not exists idx_events_session_id           on events(session_id);
create index if not exists idx_memory_chunks_campaign_id   on memory_chunks(campaign_id);
create index if not exists idx_memory_chunks_source        on memory_chunks(source_type, source_id);
create index if not exists idx_memory_chunks_fts           on memory_chunks using gin(fts);
create index if not exists idx_rules_chunks_fts            on rules_chunks using gin(fts);
create index if not exists idx_proper_nouns_campaign       on proper_nouns(campaign_id);
create index if not exists idx_relationships_campaign      on relationships(campaign_id);
create index if not exists idx_relationships_from          on relationships(from_entity);
create index if not exists idx_relationships_to            on relationships(to_entity);
create index if not exists idx_handouts_campaign_id        on handouts(campaign_id);
create index if not exists idx_npc_agents_character        on npc_agents(character_id);

-- Vector indexes (created after data is loaded, not before)
-- Run these once the tables have data:
--   create index idx_memory_chunks_embedding on memory_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);
--   create index idx_rules_chunks_embedding  on rules_chunks  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- ------------------------------------------------------------
-- Row-Level Security
-- ------------------------------------------------------------
alter table encounters          enable row level security;
alter table transcript_segments enable row level security;
alter table events              enable row level security;
alter table memory_chunks       enable row level security;
alter table proper_nouns        enable row level security;
alter table npc_agents          enable row level security;
alter table relationships       enable row level security;
alter table handouts            enable row level security;
alter table rules_chunks        enable row level security;

-- Helper: resolve campaign owner from a session id
create or replace function session_owner(sid uuid)
returns uuid
language sql stable security definer
as $$
  select c.dm_user_id
  from sessions s
  join campaigns c on c.id = s.campaign_id
  where s.id = sid
$$;

create policy "encounters_all_own" on encounters
  for all using (auth.uid() = session_owner(session_id));

create policy "transcript_segments_all_own" on transcript_segments
  for all using (auth.uid() = session_owner(session_id));

create policy "events_all_own" on events
  for all using (auth.uid() = session_owner(session_id));

create policy "memory_chunks_all_own" on memory_chunks
  for all using (
    auth.uid() = (select dm_user_id from campaigns where id = campaign_id)
  );

create policy "proper_nouns_all_own" on proper_nouns
  for all using (
    auth.uid() = (select dm_user_id from campaigns where id = campaign_id)
  );

create policy "npc_agents_all_own" on npc_agents
  for all using (
    auth.uid() = (
      select c.dm_user_id
      from characters ch
      join campaigns c on c.id = ch.campaign_id
      where ch.id = character_id
    )
  );

create policy "relationships_all_own" on relationships
  for all using (
    auth.uid() = (select dm_user_id from campaigns where id = campaign_id)
  );

create policy "handouts_all_own" on handouts
  for all using (
    auth.uid() = (select dm_user_id from campaigns where id = campaign_id)
  );

-- SRD content is read-only for all authenticated users; only service role can write
create policy "rules_chunks_select_authenticated" on rules_chunks
  for select using (auth.role() = 'authenticated');
