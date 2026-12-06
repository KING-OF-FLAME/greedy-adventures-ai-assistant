-- Documents the team uploads in /admin, split into chunks for retrieval.
-- Hybrid search: pgvector cosine distance (meaning) and Postgres full-text
-- search (exact words), merged with reciprocal rank fusion.

create extension if not exists vector with schema extensions;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200),
  mime text not null check (char_length(mime) between 1 and 120),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  storage_path text,
  chunk_count integer not null default 0,
  drafts jsonb not null default '[]'::jsonb
);

create table if not exists public.doc_chunks (
  id bigint generated always as identity primary key,
  document_id uuid not null references public.documents(id) on delete cascade,
  idx integer not null,
  content text not null check (char_length(content) between 1 and 4000),
  embedding extensions.vector(1536) not null,
  fts tsvector generated always as (to_tsvector('english', content)) stored
);

create index if not exists doc_chunks_embedding_idx on public.doc_chunks
  using hnsw (embedding extensions.vector_cosine_ops);
create index if not exists doc_chunks_fts_idx on public.doc_chunks using gin (fts);
create index if not exists doc_chunks_document_idx on public.doc_chunks (document_id);

alter table public.documents enable row level security;
alter table public.doc_chunks enable row level security;

-- query_text is an OR-joined websearch query built by the server, e.g.
-- 'parking or pokhara or dropzone'.
drop function if exists public.match_doc_chunks(extensions.vector, text, integer, integer);
create function public.match_doc_chunks(
  query_embedding extensions.vector(1536),
  query_text text,
  match_count integer default 5,
  rrf_k integer default 50
)
returns table (id bigint, document_id uuid, document_name text, content text, similarity double precision, score double precision)
language sql
stable
set search_path = public, extensions
as $$
  with semantic as (
    select c.id, row_number() over (order by c.embedding <=> query_embedding) as rank
    from public.doc_chunks c
    order by c.embedding <=> query_embedding
    limit match_count * 4
  ),
  keyword as (
    select c.id, row_number() over (order by ts_rank_cd(c.fts, q) desc) as rank
    from public.doc_chunks c, websearch_to_tsquery('english', query_text) q
    where c.fts @@ q
    order by ts_rank_cd(c.fts, q) desc
    limit match_count * 4
  )
  select c.id, c.document_id, d.name, c.content,
    1 - (c.embedding <=> query_embedding) as similarity,
    coalesce(1.0 / (rrf_k + s.rank), 0.0) + coalesce(1.0 / (rrf_k + k.rank), 0.0) as score
  from semantic s
  full outer join keyword k on s.id = k.id
  join public.doc_chunks c on c.id = coalesce(s.id, k.id)
  join public.documents d on d.id = c.document_id
  order by score desc
  limit match_count;
$$;

revoke execute on function public.match_doc_chunks(extensions.vector, text, integer, integer) from public, anon, authenticated;
grant execute on function public.match_doc_chunks(extensions.vector, text, integer, integer) to service_role;

-- Private bucket for the original files. No storage policies: only the server,
-- with the secret key, can read or write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760, array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown'
])
on conflict (id) do nothing;
