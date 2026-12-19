-- GYROSCOPE: initial schema.
-- Run once in Supabase → SQL Editor (or `supabase db push`). Safe to read top to bottom.
--
-- Security model
--   * The backend never uses a secret/service-role key. Blog access uses the public
--     (publishable) key, optionally carrying the signed-in owner's access token, so
--     every query is checked by Row Level Security (RLS).
--   * Visitors (role anon) can read published posts only. They have NO access to the
--     contact-form / newsletter tables, so those can't be written through the public API.
--   * Contact and newsletter submissions are written only by the backend, using the
--     dedicated Postgres role forms_writer, which can do exactly one thing: INSERT
--     into those two tables (it can't read anything).
--   * The owner is the one user listed in public.admins. Only that user can read
--     drafts and create, edit, publish, unpublish or delete posts, and read/delete
--     enquiries and subscribers.

-- ───────────────────────── Owner identity ─────────────────────────

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- No policies on purpose: nobody can read or edit this table through the API.
-- Add the owner from the SQL editor (see docs/SUPABASE-SETUP.md).
revoke all on public.admins from anon, authenticated;

-- True when the caller's access token belongs to the owner.
-- SECURITY DEFINER lets it read public.admins even though callers can't.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ───────────────────────── Blog posts ─────────────────────────

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  slug text not null unique
    check (char_length(slug) between 1 and 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text not null check (char_length(excerpt) between 20 and 320),
  -- Editor document (TipTap/ProseMirror JSON). HTML is rendered and sanitised by the backend.
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb
    check (jsonb_typeof(content) = 'object' and pg_column_size(content) < 1000000),
  category text check (category is null or category ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_name text not null check (char_length(author_name) between 2 and 80),
  status text not null default 'draft' check (status in ('draft', 'published')),
  -- Calculated by the backend on every save so listings can show "N min read" without loading content.
  reading_minutes smallint not null default 1 check (reading_minutes between 1 and 600),
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 170),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  -- A published post always has a publication date.
  constraint posts_published_has_date check (status <> 'published' or published_at is not null)
);

-- Journal listing: newest published first.
create index posts_published_idx on public.posts (published_at desc) where status = 'published';
-- Category pages.
create index posts_category_idx on public.posts (category, published_at desc) where status = 'published';
-- Admin list: most recently edited first.
create index posts_updated_idx on public.posts (updated_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger posts_touch_updated_at before update on public.posts
  for each row execute function public.touch_updated_at();

alter table public.posts enable row level security;

-- Anyone may read posts that are published and whose publication date has passed.
create policy "Public can read published posts" on public.posts
  for select to anon, authenticated
  using (status = 'published' and published_at <= now());

-- The owner can do everything (including reading drafts).
create policy "Owner can read all posts" on public.posts
  for select to authenticated using (public.is_admin());
create policy "Owner can create posts" on public.posts
  for insert to authenticated with check (public.is_admin());
create policy "Owner can edit posts" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Owner can delete posts" on public.posts
  for delete to authenticated using (public.is_admin());

-- Privileges (RLS does not cover TRUNCATE, so start from nothing and grant only what is needed).
-- Visitors can only read; the signed-in role can read/write, but the policies above restrict it to the owner.
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;

-- ───────────────────────── Backend-only writer for the public forms ─────────────────────────
-- A login role with no password yet (you set it in a separate step, outside this repo).
-- It owns nothing, can't read any data, and is not reachable through the Supabase REST API.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'forms_writer') then
    create role forms_writer nologin;
  end if;
end
$$;
alter role forms_writer connection limit 5;
alter role forms_writer set statement_timeout = '5s';
grant usage on schema public to forms_writer;

-- ───────────────────────── Contact form + newsletter ─────────────────────────
-- Rows are inserted ONLY by the backend (validated and rate-limited first) as forms_writer.
-- Visitors (anon) and signed-in users have no insert access. Only the owner can read or delete.

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(phone) <= 30),
  goal text not null check (char_length(goal) between 1 and 100),
  message text check (message is null or char_length(message) <= 2000),
  created_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
create policy "Backend can add enquiries" on public.enquiries
  for insert to forms_writer with check (true);
create policy "Owner can read enquiries" on public.enquiries
  for select to authenticated using (public.is_admin());
create policy "Owner can delete enquiries" on public.enquiries
  for delete to authenticated using (public.is_admin());
revoke all on public.enquiries from anon, authenticated, forms_writer;
grant insert on public.enquiries to forms_writer;
grant select, delete on public.enquiries to authenticated;

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
create policy "Backend can add subscribers" on public.subscribers
  for insert to forms_writer with check (true);
create policy "Owner can read subscribers" on public.subscribers
  for select to authenticated using (public.is_admin());
create policy "Owner can delete subscribers" on public.subscribers
  for delete to authenticated using (public.is_admin());
revoke all on public.subscribers from anon, authenticated, forms_writer;
grant insert on public.subscribers to forms_writer;
grant select, delete on public.subscribers to authenticated;
