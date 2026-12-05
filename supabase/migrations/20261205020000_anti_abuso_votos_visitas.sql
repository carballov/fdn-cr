-- Votos y visitas solo desde el servidor (B-01, B-02).
-- Requiere SUPABASE_SECRET_KEY en Vercel y el código de la rama seguridad/anti-abuso desplegado.
-- Orden: 1) variables, 2) desplegar código, 3) aplicar esta migración. Ver docs/SEGURIDAD.md.

-- Visitantes ya contados por publicación y día (huella anónima calculada en el servidor; no guarda IPs).
create table if not exists public.post_view_visitors (
  post_id uuid not null references public.posts(id) on delete cascade,
  day date not null,
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  primary key (post_id, day, visitor)
);
create index if not exists post_view_visitors_day_idx on public.post_view_visitors (day);
alter table public.post_view_visitors enable row level security;
-- Sin políticas: nadie la lee ni escribe por la API; solo la función de abajo.

create or replace function public.register_view_once(p_post uuid, p_visitor text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'America/Costa_Rica')::date;
  n int;
begin
  if not exists (select 1 from public.posts where id = p_post and status = 'published' and published_at <= now()) then
    return false;
  end if;
  insert into public.post_view_visitors (post_id, day, visitor) values (p_post, today, p_visitor)
  on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then
    return false; -- ya contado hoy
  end if;
  insert into public.post_views (post_id, day, views) values (p_post, today, 1)
  on conflict (post_id, day) do update set views = public.post_views.views + 1;
  -- Limpieza ocasional: las huellas solo sirven para el día en curso.
  if random() < 0.01 then
    delete from public.post_view_visitors where day < today - 1;
  end if;
  return true;
end; $$;

revoke all on function public.register_view_once(uuid, text) from public, anon, authenticated;
grant execute on function public.register_view_once(uuid, text) to service_role;

-- El navegador ya no puede votar ni sumar visitas directamente.
revoke execute on function public.vote_poll(uuid, int, text) from public, anon, authenticated;
grant execute on function public.vote_poll(uuid, int, text) to service_role;
revoke execute on function public.register_view(uuid) from public, anon, authenticated;
grant execute on function public.register_view(uuid) to service_role;
-- poll_results sigue disponible para anon: solo lee totales de artículos publicados.
