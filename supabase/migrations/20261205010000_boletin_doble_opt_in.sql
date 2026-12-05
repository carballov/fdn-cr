-- Boletín con doble confirmación y baja por enlace personal (M-03, I-07).
-- Requiere aplicada 20261205000000_endurecimiento_rls.sql y SUPABASE_SECRET_KEY en Vercel.
-- Orden: 1) desplegar el código de esta rama, 2) aplicar esta migración. Ver docs/SEGURIDAD.md.
--
-- Los suscriptores actuales quedan con confirmed = false: NO reciben el boletín hasta que
-- confirmen o hasta que una persona decida aplicar supabase/revision/opcional_confirmar_suscriptores_actuales.sql.

alter table public.subscribers
  add column if not exists confirmed boolean not null default false,
  add column if not exists confirmed_at timestamptz,
  add column if not exists confirm_token uuid default gen_random_uuid(),
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

create unique index if not exists subscribers_confirm_token_idx on public.subscribers (confirm_token);
create unique index if not exists subscribers_unsubscribe_token_idx on public.subscribers (unsubscribe_token);

-- Confirmación: el token sirve una sola vez y vence a los 14 días.
create or replace function public.confirm_newsletter(p_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.subscribers
     set confirmed = true, confirmed_at = now(), confirm_token = null
   where confirm_token = p_token
     and created_at > now() - interval '14 days';
  get diagnostics n = row_count;
  return n > 0;
end; $$;
revoke all on function public.confirm_newsletter(uuid) from public;
grant execute on function public.confirm_newsletter(uuid) to anon, authenticated;

-- Baja por enlace personal (no adivinable). Reemplaza la baja por correo.
create or replace function public.unsubscribe_newsletter(p_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.subscribers where unsubscribe_token = p_token;
  get diagnostics n = row_count;
  return n > 0;
end; $$;
revoke all on function public.unsubscribe_newsletter(uuid) from public;
grant execute on function public.unsubscribe_newsletter(uuid) to anon, authenticated;

-- La baja por correo permitía borrar a cualquiera conociendo su dirección (I-07).
revoke execute on function public.unsubscribe_newsletter(text) from anon, authenticated;
