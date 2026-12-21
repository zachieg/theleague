-- DPL site: database setup for a brand-new Supabase project
-- ---------------------------------------------------------------
-- Run this once in Supabase > SQL Editor, then run seed-2026.sql if you
-- want last season's data as a starting point.
--
-- The original database was set up by Lovable and its setup was never
-- saved in this repo. This file rebuilds it from the app's code and a data
-- export taken 2026-12-21. One deliberate change: the commissioner password
-- hash now lives in its own locked table, so the public site key can't read it.
-- (In the original, app_config.commissioner_password_hash was publicly readable.)
-- ---------------------------------------------------------------

create extension if not exists pgcrypto with schema extensions;

-- Teams: two players each, a group letter, record, and futures odds
create table public.teams (
  id          text primary key,
  player1     text not null,
  player2     text not null,
  odds        integer,
  wins        integer default 0,
  losses      integer default 0,
  games_won   integer default 0,
  games_lost  integer default 0,
  team_group  text
);

-- Weekly matchups (group stage)
create table public.matchups (
  id           text primary key,
  team1_id     text references public.teams(id) on delete cascade,
  team2_id     text references public.teams(id) on delete cascade,
  score1       integer,
  score2       integer,
  games_won1   integer,
  games_won2   integer,
  status       text default 'upcoming',   -- upcoming | live | final
  match_date   text not null,             -- e.g. 2026-01-06
  match_time   text,
  week         integer,
  match_group  text
);

-- Power rankings: one row per team
create table public.rankings (
  team_id        text primary key references public.teams(id) on delete cascade,
  rank           integer not null,
  previous_rank  integer not null,
  notes          text
);

-- Bets placed with the book (display only)
create table public.bets (
  id           text primary key,
  bettor       text not null,
  collector    text,
  description  text not null,
  odds         integer not null,
  stake        numeric not null,
  payout       numeric not null,
  hit          text,
  week         integer
);

-- Promos. NOTE: the app also uses this table as a key-value store.
-- Rows with ids like __SYSTEM_FUTURES__ or __SYSTEM_WEEK_3_ID hold JSON
-- (futures, weekly lines, standings order, etc.) in the description column.
create table public.promos (
  id           text primary key,
  title        text not null,
  description  text not null,
  odds         text,
  active       boolean default true
);

-- Moneyline/spread for a matchup
create table public.weekly_lines (
  id          text primary key,
  matchup_id  text references public.matchups(id) on delete cascade,
  team1_odds  integer not null,
  team2_odds  integer not null,
  spread      numeric
);

-- Leyj of the Week
create table public.leyj_entries (
  id           text primary key,
  week         integer not null,
  winner_name  text not null,
  description  text not null,
  entry_date   text not null
);

-- 16-team playoff bracket (ids like br-r1-5 = round 1, slot 5)
create table public.bracket_matchups (
  id          text primary key,
  round       integer not null,
  position    integer not null,
  seed1       integer,
  seed2       integer,
  team1_name  text,
  team2_name  text,
  score1      integer default 0,
  score2      integer default 0
);

-- End-of-week snapshots
create table public.week_archive (
  week                integer primary key,
  date_range          text not null,
  matchups_snapshot   jsonb not null,
  standings_snapshot  jsonb not null
);

-- Site settings: a single row with id = 'main'
create table public.app_config (
  id               text primary key default 'main',
  current_week     integer default 1,
  week_date_range  text,
  is_playoffs      boolean default false,
  group_names      text[]
);

-- Commissioner password (locked: the public site key cannot read this table)
create table public.commissioner_secret (
  id                          text primary key default 'main',
  commissioner_password_hash  text not null
);

-- ---------------------------------------------------------------
-- Functions the app calls
-- ---------------------------------------------------------------

-- Login check: true if the typed password matches the stored bcrypt hash
create or replace function public.verify_commissioner_password(input_password text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1 from public.commissioner_secret
    where id = 'main'
      and commissioner_password_hash = extensions.crypt(input_password, commissioner_password_hash)
  );
$$;

-- Saves a drag-and-drop reorder of the power rankings in one call.
-- Input: [{ "teamId": "1", "rank": 1, "previousRank": 2 }, ...]
create or replace function public.reorder_rankings(ranking_updates json)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item json;
begin
  for item in select * from json_array_elements(ranking_updates) loop
    update public.rankings
       set rank = (item->>'rank')::int,
           previous_rank = (item->>'previousRank')::int
     where team_id = item->>'teamId';
  end loop;
end;
$$;

-- ---------------------------------------------------------------
-- Access rules
-- ---------------------------------------------------------------
-- The site has no real user accounts: commissioner edits go straight from
-- the browser using the public key. So, like the original, anyone with the
-- key can read AND write these tables. The password only hides the edit
-- buttons. Fine for a league site; tighten it if that ever matters.
do $$
declare
  t text;
begin
  foreach t in array array[
    'teams','matchups','rankings','bets','promos','weekly_lines',
    'leyj_entries','bracket_matchups','week_archive','app_config'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Anyone can read" on public.%I for select using (true)', t);
    execute format('create policy "Site can write" on public.%I for all using (true) with check (true)', t);
  end loop;
end $$;

-- Locked table: RLS on with no policies, and no direct access for the site key
alter table public.commissioner_secret enable row level security;
revoke all on public.commissioner_secret from anon, authenticated;

-- Live updates: the site refreshes when any of these tables change
alter publication supabase_realtime add table
  public.teams, public.matchups, public.rankings, public.bets, public.promos,
  public.weekly_lines, public.leyj_entries, public.bracket_matchups,
  public.week_archive, public.app_config;

-- ---------------------------------------------------------------
-- Set the commissioner password (change the text before running!)
-- To change it later, run just this statement again with a new password.
-- ---------------------------------------------------------------
insert into public.commissioner_secret (id, commissioner_password_hash)
values ('main', extensions.crypt('CHANGE-ME', extensions.gen_salt('bf')))
on conflict (id) do update set commissioner_password_hash = excluded.commissioner_password_hash;

-- Starting settings row (seed-2026.sql replaces it if you load last season)
insert into public.app_config (id, current_week, week_date_range, is_playoffs, group_names)
values ('main', 1, '', false, array['A','B','C','D','E','F','G','H'])
on conflict (id) do nothing;
