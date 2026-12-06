-- SMTP settings move into /admin (stored as JSON under the key 'smtp', the
-- password encrypted by the server), and a tiny log the daily keep-alive job
-- writes to so the free Supabase project never pauses for inactivity.
alter table public.settings drop constraint if exists settings_key_check;
alter table public.settings add constraint settings_key_check check (key in ('notify_email', 'smtp'));
alter table public.settings drop constraint if exists settings_value_check;
alter table public.settings add constraint settings_value_check check (char_length(value) between 3 and 4000);

create table if not exists public.keepalive_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  note text not null default 'daily keep-alive' check (char_length(note) <= 100)
);
alter table public.keepalive_log enable row level security;
