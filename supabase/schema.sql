-- Student Study Planner — Supabase schema
-- Run this in Supabase Dashboard → SQL Editor → New query → Run.

create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) > 0),
  description text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists public.study_tasks (
  id          uuid primary key default gen_random_uuid(),
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  title       text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  date        date not null,
  start_time  time not null,
  end_time    time not null check (end_time > start_time),
  completed   boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists study_tasks_subject_id_idx on public.study_tasks (subject_id);
create index if not exists study_tasks_date_idx on public.study_tasks (date, start_time);

-- Beginner-friendly RLS: allow anon access (single-user demo app, no auth).
-- Tighten these policies before using real user accounts.
alter table public.subjects enable row level security;
alter table public.study_tasks enable row level security;

drop policy if exists "anon full access to subjects" on public.subjects;
create policy "anon full access to subjects"
  on public.subjects for all to anon using (true) with check (true);

drop policy if exists "anon full access to study_tasks" on public.study_tasks;
create policy "anon full access to study_tasks"
  on public.study_tasks for all to anon using (true) with check (true);
