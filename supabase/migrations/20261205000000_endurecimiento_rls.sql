-- Endurecimiento de seguridad (auditoría 4/12/2026): B-03, B-01 (parte BD), B-08, B-04, M-04.
-- ORDEN OBLIGATORIO antes de aplicar:
--   1) Crear SUPABASE_SECRET_KEY en Vercel (Production y Preview).
--   2) Desplegar el código que usa src/lib/supabase/service.ts.
--   3) Correr supabase/revision/antes_de_20261205000000.sql y resolver duplicados.
--   4) Recién entonces aplicar esta migración.

-- ---------- B-03: encuestas y etiquetas solo de contenido publicado ----------
drop policy if exists "encuestas visibles" on public.polls;
create policy "encuestas visibles" on public.polls for select to anon, authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and p.status = 'published' and p.published_at <= now())
  or (select public.is_admin())
);

drop policy if exists "post_tags lectura" on public.post_tags;
create policy "post_tags lectura" on public.post_tags for select to anon, authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and p.status = 'published' and p.published_at <= now())
  or (select public.is_admin())
);

drop policy if exists "video_tags lectura" on public.video_tags;
create policy "video_tags lectura" on public.video_tags for select to anon, authenticated using (
  exists (select 1 from public.videos v where v.id = video_id and v.status = 'published' and v.published_at <= now())
  or (select public.is_admin())
);

-- ---------- B-01 (BD): resultados y votos solo de encuestas de notas publicadas ----------
create or replace function public.poll_results(p_poll uuid)
returns table (option_index int, votes bigint)
language sql stable security definer set search_path = '' as $$
  select v.option_index, count(*)
  from public.poll_votes v
  join public.polls pl on pl.id = v.poll_id
  join public.posts p on p.id = pl.post_id
  where v.poll_id = p_poll
    and ((p.status = 'published' and p.published_at <= now()) or public.is_admin())
  group by v.option_index;
$$;

create or replace function public.vote_poll(p_poll uuid, p_option int, p_voter text)
returns void language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  select array_length(pl.options, 1) into n
  from public.polls pl join public.posts p on p.id = pl.post_id
  where pl.id = p_poll and p.status = 'published' and p.published_at <= now();
  if n is null or p_option < 0 or p_option >= n then raise exception 'opcion invalida'; end if;
  insert into public.poll_votes (poll_id, voter, option_index) values (p_poll, p_voter, p_option)
  on conflict (poll_id, voter) do nothing;
end; $$;
revoke all on function public.poll_results(uuid) from public;
revoke all on function public.vote_poll(uuid, int, text) from public;
grant execute on function public.poll_results(uuid) to anon, authenticated;
grant execute on function public.vote_poll(uuid, int, text) to anon, authenticated;

-- ---------- B-08: correo único sin importar mayúsculas ----------
alter table public.subscribers
  add constraint subscribers_email_normalizado check (email = lower(btrim(email)));
create unique index if not exists subscribers_email_lower_idx on public.subscribers (lower(email));

-- ---------- M-04: el público ya no inserta directo por la API ----------
-- Contacto y boletín insertan desde el servidor con SUPABASE_SECRET_KEY (salta RLS).
drop policy if exists "cualquiera envia mensaje" on public.messages;
drop policy if exists "cualquiera se suscribe" on public.subscribers;

-- ---------- B-04: importación de YouTube solo desde el servidor ----------
create or replace function public.import_youtube_video(p_token text, p_title text, p_description text, p_url text, p_published timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
declare inserted uuid;
begin
  if not exists (select 1 from public.app_secrets where name = 'cron_token' and value = p_token) then
    raise exception 'no autorizado';
  end if;
  if p_url !~ '^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{6,20}$' then
    raise exception 'url invalida';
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
revoke all on function public.import_youtube_video(text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.import_youtube_video(text, text, text, text, timestamptz) to service_role;
