-- OPCIONAL — DECISIÓN HUMANA. No es una migración y no se aplica sola.
--
-- Después de 20261205010000_boletin_doble_opt_in.sql, los suscriptores que ya existían
-- quedan sin confirmar y NO reciben el boletín. Opciones:
--   a) No hacer nada: solo reciben quienes se suscriban (y confirmen) de nuevo.
--   b) Pedirles que vuelvan a suscribirse en /boletin (recibirán el correo de confirmación).
--   c) Ejecutar este SQL en Supabase → SQL Editor si FDN tiene constancia de que esas
--      personas pidieron el boletín (por ejemplo, se suscribieron ellas mismas en el sitio).
--
-- Cambie la fecha '2026-12-05' por el día en que se aplicó la migración.
--
-- 1) Ver a quiénes afectaría (solo lectura):
select email, created_at
  from public.subscribers
 where confirmed = false and created_at < '2026-12-05'
 order by created_at;

-- 2) Marcarlos como confirmados (descomentar para ejecutar):
-- update public.subscribers
--    set confirmed = true, confirmed_at = now(), confirm_token = null
--  where confirmed = false and created_at < '2026-12-05';

-- 3) Después de la reconfirmación (scripts/reconfirmar-suscriptores.ts) y de que venza el plazo
--    de 30 días: borrar a quienes no confirmaron. Primero mire cuántos son:
select count(*) as sin_confirmar_vencidos
  from public.subscribers
 where confirmed = false and reconfirm_until < now();
--    Y luego, si está de acuerdo, descomente para borrar (no se puede deshacer; descargue antes
--    un respaldo desde el panel → Respaldo):
-- delete from public.subscribers
--  where confirmed = false and reconfirm_until < now();
