-- One table: booking requests sent from the chat after the user presses Confirm.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  experience_id text not null,
  package_id text not null,
  date date not null,
  people smallint not null check (people between 1 and 10),
  name text not null check (char_length(name) between 2 and 80),
  whatsapp text not null check (char_length(whatsapp) between 8 and 20),
  status text not null default 'requested' check (status in ('requested')),
  created_at timestamptz not null default now()
);

-- Only the server writes, with the secret key (which bypasses RLS).
-- With RLS on and no policies, the public (publishable) key can do nothing.
alter table public.bookings enable row level security;
