-- Bloom cycle tracker schema
-- Run this in the Supabase SQL editor (or via the Supabase MCP / CLI).

create extension if not exists "pgcrypto";

-- One row per user: onboarding answers + running averages
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  avg_cycle_length int not null default 28,
  avg_period_length int not null default 5,
  last_period_start date,
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- Logged periods (each time the user marks a period as started/ended)
create table if not exists public.periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now()
);

-- One row per day the user logs flow / mood / symptoms / notes
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  log_date date not null,
  flow text not null default 'None' check (flow in ('None', 'Light', 'Medium', 'Heavy')),
  mood smallint check (mood between 1 and 5),
  symptoms text[] not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);

alter table public.profiles enable row level security;
alter table public.periods enable row level security;
alter table public.daily_logs enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own periods" on public.periods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own daily logs" on public.daily_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
