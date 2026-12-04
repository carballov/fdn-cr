-- Correr en Supabase → SQL Editor ANTES de aplicar 20261205000000_endurecimiento_rls.sql.
-- Solo lee: no cambia nada.

-- 1) Correos repetidos si se ignoran mayúsculas/espacios (deben salir 0 filas).
select lower(btrim(email)) as correo, count(*) as veces, array_agg(id) as ids
from public.subscribers
group by lower(btrim(email))
having count(*) > 1;

-- 2) Correos que no están en minúsculas o tienen espacios (deben salir 0 filas).
select id, email from public.subscribers where email <> lower(btrim(email));

-- Si salen filas: decidir a mano cuál conservar, borrar los repetidos y normalizar, por ejemplo:
--   delete from public.subscribers where id = '<id repetido>';
--   update public.subscribers set email = lower(btrim(email)) where email <> lower(btrim(email));
