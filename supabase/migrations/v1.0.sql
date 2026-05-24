-- =====================================================================
-- LIBDEX — MIGRATION v1.1
-- New: glossary_entries, chapter_quotes, chapters.key_data
-- Run in: Supabase Dashboard → SQL Editor → New query
-- Safe to run multiple times (idempotent)
-- =====================================================================

-- ---------------------- GLOSSARY ENTRIES ----------------------
create table if not exists public.glossary_entries (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  term text not null,
  definition text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_glossary_book on public.glossary_entries(book_id);

alter table public.glossary_entries enable row level security;

drop policy if exists "glossary_select_own" on public.glossary_entries;
create policy "glossary_select_own" on public.glossary_entries for select using (
  exists (select 1 from public.books b where b.id = glossary_entries.book_id and b.user_id = auth.uid())
);
drop policy if exists "glossary_insert_own" on public.glossary_entries;
create policy "glossary_insert_own" on public.glossary_entries for insert with check (
  exists (select 1 from public.books b where b.id = glossary_entries.book_id and b.user_id = auth.uid())
);
drop policy if exists "glossary_update_own" on public.glossary_entries;
create policy "glossary_update_own" on public.glossary_entries for update using (
  exists (select 1 from public.books b where b.id = glossary_entries.book_id and b.user_id = auth.uid())
);
drop policy if exists "glossary_delete_own" on public.glossary_entries;
create policy "glossary_delete_own" on public.glossary_entries for delete using (
  exists (select 1 from public.books b where b.id = glossary_entries.book_id and b.user_id = auth.uid())
);

-- ---------------------- CHAPTER QUOTES ----------------------
create table if not exists public.chapter_quotes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  quote_text text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_quotes_chapter on public.chapter_quotes(chapter_id);

alter table public.chapter_quotes enable row level security;

drop policy if exists "quotes_select_own" on public.chapter_quotes;
create policy "quotes_select_own" on public.chapter_quotes for select using (
  exists (
    select 1 from public.chapters ch
    join public.books b on b.id = ch.book_id
    where ch.id = chapter_quotes.chapter_id and b.user_id = auth.uid()
  )
);
drop policy if exists "quotes_insert_own" on public.chapter_quotes;
create policy "quotes_insert_own" on public.chapter_quotes for insert with check (
  exists (
    select 1 from public.chapters ch
    join public.books b on b.id = ch.book_id
    where ch.id = chapter_quotes.chapter_id and b.user_id = auth.uid()
  )
);
drop policy if exists "quotes_update_own" on public.chapter_quotes;
create policy "quotes_update_own" on public.chapter_quotes for update using (
  exists (
    select 1 from public.chapters ch
    join public.books b on b.id = ch.book_id
    where ch.id = chapter_quotes.chapter_id and b.user_id = auth.uid()
  )
);
drop policy if exists "quotes_delete_own" on public.chapter_quotes;
create policy "quotes_delete_own" on public.chapter_quotes for delete using (
  exists (
    select 1 from public.chapters ch
    join public.books b on b.id = ch.book_id
    where ch.id = chapter_quotes.chapter_id and b.user_id = auth.uid()
  )
);

-- ---------------------- CHAPTERS: KEY_DATA COLUMN ----------------------
alter table public.chapters add column if not exists key_data text;
