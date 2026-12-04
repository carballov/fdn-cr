-- Migración aplicada en Supabase (20261203233124)
-- Autores
create table public.authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  role text not null default '' check (char_length(role) <= 120),
  bio text not null default '' check (char_length(bio) <= 2000),
  bio_draft boolean not null default true,
  photo_url text,
  instagram text not null default '' check (char_length(instagram) <= 60),
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.authors enable row level security;
create policy "autores visibles" on public.authors for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "autores admin inserta" on public.authors for insert to authenticated with check ((select public.is_admin()));
create policy "autores admin edita" on public.authors for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "autores admin borra" on public.authors for delete to authenticated using ((select public.is_admin()));

insert into public.authors (slug, name, role, bio, bio_draft, photo_url, instagram, sort_order) values
('gabriel-sarceno', 'Gabriel Sarceño', 'Fundador y periodista',
 E'Estudiante avanzado de Periodismo en la Universidad Latina de Costa Rica. Fundó FDN Costa Rica en octubre de 2026 junto a Isaac Vargas.\n\nCubre la Liga Tica, el fútbol europeo y las selecciones. Es fanático del fútbol internacional fuera de los focos: la Liga MX, el fútbol griego y las segundas divisiones. Sus referentes en el periodismo deportivo son el Dr. García y Christian Martinoli.',
 true, '/img/equipo/gabriel-sarceno.jpg', 'sarceno_periodista', 1),
('isaac-vargas', 'Isaac Vargas', 'Cofundador y periodista',
 E'Estudiante avanzado de Periodismo y cofundador de FDN Costa Rica.\n\nCubre la Liga Tica, el fútbol europeo y las selecciones.',
 true, '/img/equipo/isaac-vargas.jpg', 'isaac.vh_periodista', 2);

alter table public.posts add column author_id uuid references public.authors(id) on delete set null;
create index posts_author_idx on public.posts (author_id);
update public.posts p set author_id = a.id from public.authors a where a.name = p.author;

-- Búsqueda en español sin tildes
create extension if not exists unaccent with schema extensions;
create or replace function public.f_unaccent(text) returns text
language sql immutable parallel safe strict set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;

alter table public.posts add column search tsvector generated always as (
  setweight(to_tsvector('spanish'::regconfig, public.f_unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('spanish'::regconfig, public.f_unaccent(coalesce(excerpt, ''))), 'B') ||
  setweight(to_tsvector('spanish'::regconfig, public.f_unaccent(regexp_replace(coalesce(body_html, ''), '<[^>]+>', ' ', 'g'))), 'C')
) stored;
create index posts_search_idx on public.posts using gin (search);

create or replace function public.search_posts(q text)
returns setof public.posts
language sql stable security invoker set search_path = ''
as $$
  select p.* from public.posts p
  where p.status = 'published' and p.published_at <= now()
    and p.search @@ websearch_to_tsquery('spanish'::regconfig, public.f_unaccent(q))
  order by ts_rank(p.search, websearch_to_tsquery('spanish'::regconfig, public.f_unaccent(q))) desc, p.published_at desc
  limit 50;
$$;
grant execute on function public.search_posts(text) to anon, authenticated;
