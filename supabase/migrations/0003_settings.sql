-- Small key/value settings edited from /admin, e.g. the address that gets an
-- email for each new lead. Server only: row level security on, no policies,
-- so only the secret key (used by the server) can read or write it.
create table if not exists public.settings (
  key text primary key check (key in ('notify_email')),
  value text not null check (char_length(value) between 3 and 254),
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;
