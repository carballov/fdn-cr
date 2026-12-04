-- Migración aplicada en Supabase (20261204002557)
-- 31. Etiquetas (equipos, jugadores, temas)  /  26. Páginas por equipo
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  kind text not null default 'tema' check (kind in ('equipo','jugador','tema')),
  keywords text[] not null default '{}',
  espn_name text,
  created_at timestamptz not null default now()
);
alter table public.tags enable row level security;
create policy "etiquetas lectura" on public.tags for select to anon, authenticated using (true);
create policy "etiquetas admin inserta" on public.tags for insert to authenticated with check ((select public.is_admin()));
create policy "etiquetas admin edita" on public.tags for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "etiquetas admin borra" on public.tags for delete to authenticated using ((select public.is_admin()));

create table public.post_tags (
  post_id uuid not null references public.posts(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);
create index post_tags_tag_idx on public.post_tags (tag_id);
alter table public.post_tags enable row level security;
create policy "post_tags lectura" on public.post_tags for select to anon, authenticated using (true);
create policy "post_tags admin escribe" on public.post_tags for insert to authenticated with check ((select public.is_admin()));
create policy "post_tags admin borra" on public.post_tags for delete to authenticated using ((select public.is_admin()));

create table public.video_tags (
  video_id uuid not null references public.videos(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (video_id, tag_id)
);
create index video_tags_tag_idx on public.video_tags (tag_id);
alter table public.video_tags enable row level security;
create policy "video_tags lectura" on public.video_tags for select to anon, authenticated using (true);
create policy "video_tags admin escribe" on public.video_tags for insert to authenticated with check ((select public.is_admin()));
create policy "video_tags admin borra" on public.video_tags for delete to authenticated using ((select public.is_admin()));

insert into public.tags (slug, name, kind, keywords, espn_name) values
('saprissa','Saprissa','equipo','{saprissa,morad}','Saprissa'),
('herediano','Herediano','equipo','{herediano,heredia,team,csh}','Herediano'),
('alajuelense','Alajuelense','equipo','{alajuelense,lda,manudo,liga deportiva}','Alajuelense'),
('cartagines','Cartaginés','equipo','{cartaginés,cartagines,cartago,brumos}','Cartaginés'),
('sporting','Sporting San José','equipo','{sporting}','Sporting San José'),
('san-carlos','AD San Carlos','equipo','{ad san carlos}','AD San Carlos'),
('puntarenas','Puntarenas FC','equipo','{puntarenas}','Puntarenas FC'),
('inter-san-carlos','Inter de San Carlos','equipo','{inter san carlos,inter de san carlos}','Inter de San Carlos'),
('escorpiones','Escorpiones Belén','equipo','{escorpiones}','Escorpiones Belén'),
('perez-zeledon','Pérez Zeledón','equipo','{pérez zeledón,perez zeledon}','Pérez Zeledón'),
('seleccion','Selección de Costa Rica','equipo','{selección,seleccion,la sele,sele ,tricolor,costa rica vs,nations league}',null),
('keylor-navas','Keylor Navas','jugador','{keylor}',null),
('ascenso','Liga de Ascenso','tema','{ascenso,tercera división,segunda división,limón united,linafa}',null),
('futbol-europeo','Fútbol europeo','tema','{champions,balón de oro,balon de oro,musiala,clásico en españa,ligas europeas}',null);

-- Etiquetado automático de los videos existentes según su título y descripción
insert into public.video_tags (video_id, tag_id)
select distinct v.id, t.id from public.videos v
join public.tags t on exists (
  select 1 from unnest(t.keywords) k where lower(v.title || ' ' || v.description) like '%' || k || '%'
)
on conflict do nothing;

-- 28. Cobertura en vivo
alter table public.posts drop constraint posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('noticia','analisis','opinion','entrevista','cronica','envivo'));
alter table public.posts add column live_open boolean not null default false;

create table public.live_entries (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  minute text not null default '' check (char_length(minute) <= 10),
  text text not null check (char_length(text) between 1 and 1000),
  highlight boolean not null default false,
  created_at timestamptz not null default now()
);
create index live_entries_post_idx on public.live_entries (post_id, created_at desc);
alter table public.live_entries enable row level security;
create policy "envivo lectura" on public.live_entries for select to anon, authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and p.status = 'published' and p.published_at <= now())
  or (select public.is_admin())
);
create policy "envivo admin inserta" on public.live_entries for insert to authenticated with check ((select public.is_admin()));
create policy "envivo admin edita" on public.live_entries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "envivo admin borra" on public.live_entries for delete to authenticated using ((select public.is_admin()));

-- 24. Importación automática de YouTube: función protegida por un token secreto
create table public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security;
-- sin políticas: nadie la lee por la API; solo las funciones security definer

create or replace function public.import_youtube_video(p_token text, p_title text, p_description text, p_url text, p_published timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
declare inserted uuid;
begin
  if not exists (select 1 from public.app_secrets where name = 'cron_token' and value = p_token) then
    raise exception 'no autorizado';
  end if;
  if exists (select 1 from public.videos where url = p_url
             or url = replace(p_url, 'watch?v=', 'shorts/')) then
    return false;
  end if;
  insert into public.videos (title, description, platform, url, status, published_at)
  values (left(p_title, 200), left(coalesce(p_description, ''), 1000), 'youtube', p_url, 'published', p_published)
  returning id into inserted;
  insert into public.video_tags (video_id, tag_id)
  select inserted, t.id from public.tags t
  where exists (select 1 from unnest(t.keywords) k where lower(p_title || ' ' || coalesce(p_description,'')) like '%' || k || '%')
  on conflict do nothing;
  return true;
end; $$;
revoke all on function public.import_youtube_video(text, text, text, text, timestamptz) from public;
grant execute on function public.import_youtube_video(text, text, text, text, timestamptz) to anon, authenticated;
