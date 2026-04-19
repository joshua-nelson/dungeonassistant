-- ============================================================
-- DM Copilot — Initial Schema
-- Run this in the Supabase SQL Editor for your project.
-- ============================================================

-- ------------------------------------------------------------
-- Profiles (mirrors auth.users, auto-populated via trigger)
-- ------------------------------------------------------------
create table if not exists profiles (
  id           uuid primary key references auth.users on delete cascade,
  email        text,
  display_name text,
  created_at   timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Campaigns
-- ------------------------------------------------------------
create table if not exists campaigns (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  dm_user_id         uuid not null references profiles(id) on delete cascade,
  name               text not null,
  description        text,
  system             text not null default 'd&d5e',
  current_session_id uuid  -- set after first session is created
);

-- ------------------------------------------------------------
-- Sessions
-- ------------------------------------------------------------
create table if not exists sessions (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  campaign_id    uuid not null references campaigns(id) on delete cascade,
  session_number integer not null default 1,
  title          text,
  status         text not null default 'active'
                   check (status in ('active', 'ended')),
  started_at     timestamptz not null default now(),
  ended_at       timestamptz,
  notes          text
);

-- Allow campaigns to reference their current session
alter table campaigns
  add constraint fk_current_session
  foreign key (current_session_id) references sessions(id)
  on delete set null
  deferrable initially deferred;

-- ------------------------------------------------------------
-- Characters (PCs and NPCs)
-- ------------------------------------------------------------
create table if not exists characters (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  campaign_id      uuid not null references campaigns(id) on delete cascade,
  name             text not null,
  player_name      text,                     -- null for NPCs
  race             text,
  class            text not null,
  level            integer not null default 1,
  hp_current       integer not null default 1,
  hp_max           integer not null default 1,
  ac               integer not null default 10,
  initiative_bonus integer not null default 0,
  speed            integer not null default 30,
  -- Ability scores
  str              integer not null default 10,
  dex              integer not null default 10,
  con              integer not null default 10,
  int              integer not null default 10,
  wis              integer not null default 10,
  cha              integer not null default 10,
  -- Proficiency / complex data stored as JSONB
  saves            jsonb not null default '{}',
  skills           jsonb not null default '{}',
  features         jsonb not null default '[]',
  spell_slots      jsonb not null default '{}',
  conditions       text[] not null default '{}',
  is_npc           boolean not null default false,
  -- UI hints (match existing Player type)
  portrait_hue     integer default 220,
  speaker_color    text    default '220'
);

-- ------------------------------------------------------------
-- Row-Level Security
-- ------------------------------------------------------------
alter table profiles   enable row level security;
alter table campaigns  enable row level security;
alter table sessions   enable row level security;
alter table characters enable row level security;

-- Profiles: users see and edit only their own row
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- Campaigns: DM owns all operations on their campaigns
create policy "campaigns_all_own" on campaigns
  for all using (auth.uid() = dm_user_id);

-- Sessions: DM reaches sessions via their campaigns
create policy "sessions_all_own" on sessions
  for all using (
    auth.uid() = (
      select dm_user_id from campaigns where id = campaign_id
    )
  );

-- Characters: same path
create policy "characters_all_own" on characters
  for all using (
    auth.uid() = (
      select dm_user_id from campaigns where id = campaign_id
    )
  );

-- ------------------------------------------------------------
-- Trigger: auto-create profile on signup
-- ------------------------------------------------------------
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
