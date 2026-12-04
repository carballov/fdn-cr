-- ⚠️⚠️ NO APLICAR HASTA QUE TODOS LOS ADMINS TENGAN MFA (verificación en dos pasos) ACTIVADO ⚠️⚠️
--
-- Está fuera de supabase/migrations/ a propósito, para que `supabase db push` no la aplique sola.
-- Si se aplica antes de tiempo, los admins sin segundo factor pierden TODO acceso de escritura
-- (publicar, subir imágenes, ver mensajes) aunque el código los deje entrar.
--
-- Cuándo aplicarla:
--   1. Cada admin activó la verificación en dos pasos en /admin/login/mfa
--      (Supabase → Authentication → Users → cada admin muestra un factor TOTP "verified").
--   2. En Vercel: REQUIRE_ADMIN_MFA=true y nuevo despliegue. Probar entrar con cada admin.
--   3. Copiar este archivo a supabase/migrations/<fecha_hora_actual>_is_admin_aal2.sql
--      (timestamp posterior al último) y aplicarlo en Supabase → SQL Editor.
--
-- Vuelta atrás (si alguien queda fuera): ejecutar la definición original de is_admin()
-- (supabase/migrations/20261203215551_esquema_inicial.sql, líneas 9-19).

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
     and coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2';
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
