-- Migración aplicada en Supabase (20261204003130)
create or replace function public.unsubscribe_newsletter(p_email text)
returns void language sql security definer set search_path = '' as $$
  delete from public.subscribers where email = lower(trim(p_email));
$$;
revoke all on function public.unsubscribe_newsletter(text) from public;
grant execute on function public.unsubscribe_newsletter(text) to anon, authenticated;
