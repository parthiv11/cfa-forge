-- CFA Forge progress + auth (run in Supabase → SQL Editor)
-- Per-user rows keyed by auth.uid(); legacy 'solo' policies removed.

create table if not exists public.user_progress (
  id text primary key,
  updated_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  exam_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "solo select" on public.user_progress;
drop policy if exists "solo insert" on public.user_progress;
drop policy if exists "solo update" on public.user_progress;
drop policy if exists "progress select own" on public.user_progress;
drop policy if exists "progress insert own" on public.user_progress;
drop policy if exists "progress update own" on public.user_progress;
drop policy if exists "progress delete own" on public.user_progress;
drop policy if exists "profiles select own" on public.profiles;
drop policy if exists "profiles upsert own" on public.profiles;
drop policy if exists "profiles update own" on public.profiles;

-- Authenticated users may only touch their own progress row (id = auth.uid()::text)
create policy "progress select own"
  on public.user_progress for select
  to authenticated
  using (id = auth.uid()::text);

create policy "progress insert own"
  on public.user_progress for insert
  to authenticated
  with check (id = auth.uid()::text);

create policy "progress update own"
  on public.user_progress for update
  to authenticated
  using (id = auth.uid()::text)
  with check (id = auth.uid()::text);

create policy "progress delete own"
  on public.user_progress for delete
  to authenticated
  using (id = auth.uid()::text);

create policy "profiles select own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles upsert own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

create policy "profiles update own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Admin / custom chapterwise question bank (per authenticated user)
create table if not exists public.custom_question_bank (
  id text primary key,
  updated_at timestamptz not null default now(),
  questions jsonb not null default '[]'::jsonb
);

alter table public.custom_question_bank enable row level security;

drop policy if exists "custom bank select own" on public.custom_question_bank;
drop policy if exists "custom bank insert own" on public.custom_question_bank;
drop policy if exists "custom bank update own" on public.custom_question_bank;
drop policy if exists "custom bank delete own" on public.custom_question_bank;

create policy "custom bank select own"
  on public.custom_question_bank for select
  to authenticated
  using (id = auth.uid()::text);

create policy "custom bank insert own"
  on public.custom_question_bank for insert
  to authenticated
  with check (id = auth.uid()::text);

create policy "custom bank update own"
  on public.custom_question_bank for update
  to authenticated
  using (id = auth.uid()::text)
  with check (id = auth.uid()::text);

create policy "custom bank delete own"
  on public.custom_question_bank for delete
  to authenticated
  using (id = auth.uid()::text);

-- Optional: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
