-- Cohort registrations (2026-11-27): the public form at /register writes here; only admins can read them.
create table if not exists public.cohort_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cohort_number int,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  whatsapp text not null check (char_length(whatsapp) between 6 and 40),
  location text check (char_length(location) <= 120),
  level text check (char_length(level) <= 60),
  link text check (char_length(link) <= 300),
  goals text check (char_length(goals) <= 2000),
  heard_from text check (char_length(heard_from) <= 120)
);
-- one registration per email per cohort
create unique index if not exists cohort_registrations_once on public.cohort_registrations (coalesce(cohort_number, 0), lower(email));

alter table public.cohort_registrations enable row level security;

-- anyone may register; nobody but an admin may read, and only an admin may remove one
drop policy if exists "anyone can register" on public.cohort_registrations;
create policy "anyone can register" on public.cohort_registrations for insert to anon, authenticated with check (true);
drop policy if exists "admins read registrations" on public.cohort_registrations;
create policy "admins read registrations" on public.cohort_registrations for select to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));
drop policy if exists "admins remove registrations" on public.cohort_registrations;
create policy "admins remove registrations" on public.cohort_registrations for delete to authenticated
  using (exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email')));

grant insert on public.cohort_registrations to anon, authenticated;
grant select, delete on public.cohort_registrations to authenticated;
