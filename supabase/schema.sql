-- CFA Forge single-user progress store (Supabase free tier)
-- Run in Supabase → SQL Editor

create table if not exists public.user_progress (
  id text primary key,
  updated_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb
);

alter table public.user_progress enable row level security;

-- Personal app: anon key can read/write only the configured row id (default 'solo').
-- For stronger security later, switch to authenticated users + auth.uid().

drop policy if exists "solo select" on public.user_progress;
drop policy if exists "solo insert" on public.user_progress;
drop policy if exists "solo update" on public.user_progress;

create policy "solo select"
  on public.user_progress for select
  to anon, authenticated
  using (id = 'solo');

create policy "solo insert"
  on public.user_progress for insert
  to anon, authenticated
  with check (id = 'solo');

create policy "solo update"
  on public.user_progress for update
  to anon, authenticated
  using (id = 'solo')
  with check (id = 'solo');
