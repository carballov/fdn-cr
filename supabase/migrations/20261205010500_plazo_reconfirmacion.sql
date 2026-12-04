-- Plazo para que los suscriptores que ya existían puedan reconfirmar (M-03).
-- Requiere aplicada 20261205010000_boletin_doble_opt_in.sql.
--
-- Problema: confirm_newsletter() solo acepta tokens de filas con created_at de los últimos 14 días,
-- así que los enlaces del correo de reconfirmación (scripts/reconfirmar-suscriptores.ts) no
-- funcionarían para quienes se suscribieron antes. Esta migración les da 30 días contados desde
-- que se aplica. Aplíquela el mismo día en que vaya a correr el script.
-- Las altas nuevas siguen con el plazo de 14 días.

alter table public.subscribers
  add column if not exists reconfirm_until timestamptz;

update public.subscribers
   set reconfirm_until = now() + interval '30 days'
 where confirmed = false and confirm_token is not null and reconfirm_until is null;

create or replace function public.confirm_newsletter(p_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.subscribers
     set confirmed = true, confirmed_at = now(), confirm_token = null, reconfirm_until = null
   where confirm_token = p_token
     and (created_at > now() - interval '14 days' or reconfirm_until > now());
  get diagnostics n = row_count;
  return n > 0;
end; $$;
revoke all on function public.confirm_newsletter(uuid) from public;
grant execute on function public.confirm_newsletter(uuid) to anon, authenticated;
