# Seguridad — guía de despliegue

Resultado de la auditoría del 4/12/2026. Cada cambio vino en un pull request temático.
Las migraciones **no se aplican solas**: alguien con acceso a Supabase las corre a mano
(SQL Editor o `supabase db push`) en el orden indicado.

## Cómo se aplican las migraciones en este proyecto
- No hay `supabase/config.toml` ni CI de base de datos: Vercel solo despliega el código.
- Las migraciones de `supabase/migrations/` se aplicaron a mano en el proyecto `hfmovjrzugcserwjbwjf`.
- Para aplicar una nueva: Supabase → SQL Editor → pegar el archivo completo → Run.
  (O con la CLI: `supabase link --project-ref hfmovjrzugcserwjbwjf` y `supabase db push`.)

## Endurecimiento de la base (PR `seguridad/endurecimiento-base-de-datos`)
Orden obligatorio:
1. Crear `SUPABASE_SECRET_KEY` en Vercel (Production y Preview), marcada como *Sensitive*.
2. Desplegar el código (fusionar el PR). El sitio sigue funcionando igual.
3. Correr `supabase/revision/antes_de_20261205000000.sql` (solo lee) y resolver duplicados.
4. Aplicar `supabase/migrations/20261205000000_endurecimiento_rls.sql`.

Si se aplica la migración sin el paso 1, el formulario de contacto, el boletín y la
importación de YouTube dejan de guardar (fallan cerrados, sin exponer datos).
