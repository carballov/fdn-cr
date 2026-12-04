-- Migración aplicada en Supabase (20261203235849)
-- 12. Fe de erratas  /  13. Tipo de pieza
alter table public.posts
  add column correction text not null default '' check (char_length(correction) <= 1000),
  add column correction_at timestamptz,
  add column kind text not null default 'noticia' check (kind in ('noticia','analisis','opinion','entrevista','cronica'));

-- Estadios (galería) y autor de videos (portafolio)
create table public.stadiums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  city text not null default '' check (char_length(city) <= 120),
  club text not null default '' check (char_length(club) <= 120),
  photo_url text,
  description text not null default '' check (char_length(description) <= 1500),
  created_at timestamptz not null default now()
);
alter table public.stadiums enable row level security;
create policy "estadios lectura" on public.stadiums for select to anon, authenticated using (true);
create policy "estadios admin inserta" on public.stadiums for insert to authenticated with check ((select public.is_admin()));
create policy "estadios admin edita" on public.stadiums for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "estadios admin borra" on public.stadiums for delete to authenticated using ((select public.is_admin()));

alter table public.videos
  add column author_id uuid references public.authors(id) on delete set null,
  add column stadium_id uuid references public.stadiums(id) on delete set null;
create index videos_author_idx on public.videos (author_id);
create index videos_stadium_idx on public.videos (stadium_id);
alter table public.posts add column stadium_id uuid references public.stadiums(id) on delete set null;
create index posts_stadium_idx on public.posts (stadium_id);

-- 16. Visitas propias por publicación (sin datos personales)
create table public.post_views (
  post_id uuid not null references public.posts(id) on delete cascade,
  day date not null default (now() at time zone 'America/Costa_Rica')::date,
  views int not null default 0,
  primary key (post_id, day)
);
alter table public.post_views enable row level security;
create policy "admin ve visitas" on public.post_views for select to authenticated using ((select public.is_admin()));

create or replace function public.register_view(p_post uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.posts where id = p_post and status = 'published' and published_at <= now()) then
    return;
  end if;
  insert into public.post_views (post_id, day, views)
  values (p_post, (now() at time zone 'America/Costa_Rica')::date, 1)
  on conflict (post_id, day) do update set views = public.post_views.views + 1;
end; $$;
revoke all on function public.register_view(uuid) from public;
grant execute on function public.register_view(uuid) to anon, authenticated;

-- 17. Boletín
create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 3 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
create policy "cualquiera se suscribe" on public.subscribers for insert to anon, authenticated with check (true);
create policy "admin ve suscriptores" on public.subscribers for select to authenticated using ((select public.is_admin()));
create policy "admin borra suscriptores" on public.subscribers for delete to authenticated using ((select public.is_admin()));

-- 19. Encuestas
create table public.polls (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null unique references public.posts(id) on delete cascade,
  question text not null check (char_length(question) between 1 and 200),
  options text[] not null check (array_length(options, 1) between 2 and 4),
  created_at timestamptz not null default now()
);
alter table public.polls enable row level security;
create policy "encuestas visibles" on public.polls for select to anon, authenticated using (true);
create policy "encuestas admin inserta" on public.polls for insert to authenticated with check ((select public.is_admin()));
create policy "encuestas admin edita" on public.polls for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "encuestas admin borra" on public.polls for delete to authenticated using ((select public.is_admin()));

create table public.poll_votes (
  poll_id uuid not null references public.polls(id) on delete cascade,
  voter text not null check (char_length(voter) between 16 and 64),
  option_index int not null check (option_index between 0 and 3),
  created_at timestamptz not null default now(),
  primary key (poll_id, voter)
);
alter table public.poll_votes enable row level security;

create or replace function public.poll_results(p_poll uuid)
returns table (option_index int, votes bigint)
language sql stable security definer set search_path = '' as $$
  select option_index, count(*) from public.poll_votes where poll_id = p_poll group by option_index;
$$;
create or replace function public.vote_poll(p_poll uuid, p_option int, p_voter text)
returns void language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  select array_length(options, 1) into n from public.polls where id = p_poll;
  if n is null or p_option < 0 or p_option >= n then raise exception 'opcion invalida'; end if;
  insert into public.poll_votes (poll_id, voter, option_index) values (p_poll, p_voter, p_option)
  on conflict (poll_id, voter) do nothing;
end; $$;
revoke all on function public.poll_results(uuid) from public;
revoke all on function public.vote_poll(uuid, int, text) from public;
grant execute on function public.poll_results(uuid) to anon, authenticated;
grant execute on function public.vote_poll(uuid, int, text) to anon, authenticated;

-- Autores conocidos de algunos videos (según el propio texto del video)
update public.videos set author_id = (select id from public.authors where slug = 'gabriel-sarceno')
  where url like '%7713104809754135829%';
update public.videos set author_id = (select id from public.authors where slug = 'isaac-vargas')
  where url like '%7713101420987305237%' or url like '%7711610892286315796%' or url like '%qrzYQ_--EeU%';
update public.videos set description = 'Entrevistas a la afición antes del encuentro.' where url like '%7713382832927771925%';
