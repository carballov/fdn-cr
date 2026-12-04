-- Migración aplicada en Supabase (20261203215551)
-- Administradores
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admin ve su fila" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- Categorías
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
create policy "categorias lectura publica" on public.categories for select to anon, authenticated using (true);
create policy "categorias admin inserta" on public.categories for insert to authenticated with check ((select public.is_admin()));
create policy "categorias admin edita" on public.categories for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "categorias admin borra" on public.categories for delete to authenticated using ((select public.is_admin()));

insert into public.categories (name, slug) values
  ('Liga Tica', 'liga-tica'), ('Noticias', 'noticias'), ('Debate', 'debate');

-- Publicaciones
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  cover_url text,
  cover_alt text not null default '',
  cover_credit text not null default '',
  author text not null default 'Gabriel Sarceño',
  category_id uuid references public.categories(id) on delete set null,
  body_html text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_pub_idx on public.posts (status, published_at desc);
create index posts_category_idx on public.posts (category_id);
alter table public.posts enable row level security;
create policy "posts publicados visibles" on public.posts for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or (select public.is_admin()));
create policy "posts admin inserta" on public.posts for insert to authenticated with check ((select public.is_admin()));
create policy "posts admin edita" on public.posts for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "posts admin borra" on public.posts for delete to authenticated using ((select public.is_admin()));

-- Videos
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 1000),
  platform text not null check (platform in ('youtube','tiktok','instagram','upload')),
  url text not null,
  status text not null default 'published' check (status in ('draft','published')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index videos_pub_idx on public.videos (status, published_at desc);
alter table public.videos enable row level security;
create policy "videos publicados visibles" on public.videos for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or (select public.is_admin()));
create policy "videos admin inserta" on public.videos for insert to authenticated with check ((select public.is_admin()));
create policy "videos admin edita" on public.videos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "videos admin borra" on public.videos for delete to authenticated using ((select public.is_admin()));

-- Mensajes de contacto
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "cualquiera envia mensaje" on public.messages for insert to anon, authenticated
  with check (read = false);
create policy "admin lee mensajes" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "admin marca mensajes" on public.messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra mensajes" on public.messages for delete to authenticated using ((select public.is_admin()));

-- updated_at automático
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

-- Storage: bucket público de medios
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']);
create policy "media admin sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin edita" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
