-- Lo más leído (M-1): notas publicadas con más visitas en los últimos días.
-- post_views solo la puede leer un admin (RLS), así que esta función SECURITY DEFINER expone
-- únicamente el ORDEN de las notas ya publicadas, nunca las cifras de visitas.
-- Solo agrega una función: no cambia tablas ni políticas. Se puede aplicar antes o después del código
-- (sin ella, la portada muestra las notas más recientes).

create or replace function public.most_read_posts(p_days int default 7, p_limit int default 5)
returns setof public.posts
language sql stable security definer set search_path = ''
as $$
  select p.*
    from public.posts p
    join (
      select v.post_id, sum(v.views) as total
        from public.post_views v
       where v.day >= (now() at time zone 'America/Costa_Rica')::date - greatest(1, least(p_days, 90))
       group by v.post_id
    ) t on t.post_id = p.id
   where p.status = 'published' and p.published_at <= now()
   order by t.total desc, p.published_at desc
   limit greatest(1, least(p_limit, 20));
$$;
revoke all on function public.most_read_posts(int, int) from public;
grant execute on function public.most_read_posts(int, int) to anon, authenticated;

create index if not exists post_views_day_idx on public.post_views (day);
