-- Growthwapi Step 5 Migrations: Scheduled Broadcasts + Keyword Menu Bot
-- Run in Supabase Dashboard -> SQL Editor

-- 1. Add scheduling columns to broadcasts table & allow scheduled/queued/processing statuses
alter table public.broadcasts
  add column if not exists scheduled_at timestamptz,
  add column if not exists payload jsonb;

alter table public.broadcasts
  drop constraint if exists broadcasts_status_check;

alter table public.broadcasts
  add constraint broadcasts_status_check
  check (status in ('pending', 'scheduled', 'queued', 'processing', 'completed', 'failed', 'cancelled'));

-- 2. Create keyword_flows table for No-Code Keyword & Menu Bot
create table if not exists public.keyword_flows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  keyword text not null,
  match_type text not null default 'contains' check (match_type in ('exact', 'contains')),
  reply_text text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.keyword_flows enable row level security;
