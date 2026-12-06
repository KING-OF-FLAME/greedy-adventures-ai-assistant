-- Call-back requests from the hand-off card, sent when the assistant is not sure.
create table if not exists public.callback_requests (
  id uuid primary key default gen_random_uuid(),
  phone text not null check (char_length(phone) between 8 and 20),
  topic text not null check (char_length(topic) between 1 and 300),
  created_at timestamptz not null default now()
);

-- Server-only writes with the secret key, as for bookings.
alter table public.callback_requests enable row level security;
