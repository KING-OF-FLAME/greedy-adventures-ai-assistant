-- Learning loop: thumbs up/down on answers, and answers the team writes in
-- /admin (FAQs) that the bot uses from then on. Catalog: packages added or
-- edited in /admin, applied on top of src/data/site-data.json.
-- All server only: row level security on, no policies.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  rating text not null check (rating in ('up', 'down')),
  question text not null check (char_length(question) between 1 and 1000),
  answer text not null default '' check (char_length(answer) <= 4000),
  resolved boolean not null default false
);
alter table public.feedback enable row level security;

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  question text not null check (char_length(question) between 3 and 500),
  answer text not null check (char_length(answer) between 1 and 2000)
);
alter table public.faqs enable row level security;

create table if not exists public.catalog_packages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  experience_id text not null check (char_length(experience_id) between 1 and 80),
  package_id text not null check (package_id ~ '^[a-z0-9-]{1,60}$'),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 600),
  price_amount numeric not null check (price_amount >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  included text[] not null default '{}',
  removed boolean not null default false,
  unique (experience_id, package_id)
);
alter table public.catalog_packages enable row level security;
