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

## Boletín con doble confirmación (PR `seguridad/boletin-doble-opt-in`)
Requiere el PR anterior desplegado y su migración aplicada. Orden:
1. (Recomendado) Crear cuenta en Resend, verificar el dominio del remitente y agregar en Vercel
   `RESEND_API_KEY` (Sensitive) y `NEWSLETTER_FROM` (ej. `FDN Costa Rica <boletin@su-dominio>`).
   Opcional: `NEWSLETTER_TEST_TO` (a dónde llegan las pruebas). Sin Resend se sigue usando Gmail.
2. Desplegar el código. Hasta aplicar la migración, la suscripción funciona como antes y el panel
   avisa que el envío del boletín está en pausa (para no mandar a correos sin confirmar).
3. Aplicar `supabase/migrations/20261205010000_boletin_doble_opt_in.sql`.
4. Decidir qué hacer con los suscriptores que ya existían (quedan sin confirmar y no reciben).
   Recomendado: el mismo día, aplicar `supabase/migrations/20261205010500_plazo_reconfirmacion.sql`
   (les da 30 días para confirmar) y correr una sola vez `scripts/reconfirmar-suscriptores.ts`
   (instrucciones en `scripts/COMO-RECONFIRMAR.md`). Alternativa: ver
   `supabase/revision/opcional_confirmar_suscriptores_actuales.sql`. No se hace automáticamente.

Cómo funciona:
- Alta en `/boletin` → correo con enlace `/boletin/confirmar?token=…` → botón "Confirmar suscripción".
  El enlace sirve una vez y vence a los 14 días. Pedirlo de nuevo genera otro enlace.
- El boletín se envía solo a confirmados, un correo por persona, con su enlace personal de baja
  (`/boletin/baja?token=…`) y las cabeceras `List-Unsubscribe` / `List-Unsubscribe-Post`
  (baja en un clic desde Gmail/Outlook, ruta `POST /api/boletin/baja`).
- Quien escribe su correo en `/boletin/baja` recibe el enlace de baja en ese correo: ya no se puede
  dar de baja a otra persona sabiendo solo su dirección.
- Los enlaces abren una página con botón (no actúan solos) porque los antivirus de correo abren
  los enlaces automáticamente.

## Anti-abuso (PR `seguridad/anti-abuso`)
Variables nuevas (todas opcionales; si faltan, esa protección queda apagada y se avisa en los registros):
`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`,
`TURNSTILE_SECRET_KEY`, `VOTE_SALT`.

Orden:
1. Crear las variables en Vercel (Production y Preview). Las de Turnstile deben ir juntas:
   la pública se incrusta al compilar, así que hay que volver a desplegar después de crearla.
2. Desplegar el código.
3. Aplicar `supabase/migrations/20261205020000_anti_abuso_votos_visitas.sql`
   (requiere `SUPABASE_SECRET_KEY`, igual que el PR de base de datos).

Qué hace:
- Límite de intentos por IP (y por cuenta en el login): login 10/15 min por IP y 5/15 min por cuenta,
  recuperar contraseña 3/h, contacto 5/h, boletín 5/h, votos 30/h. Si Redis falla, se deja pasar.
- Turnstile en contacto y boletín, verificado en el servidor. En el pie de página solo se carga
  cuando la persona toca el formulario.
- Votos: el servidor calcula una huella anónima `sha256(VOTE_SALT + fecha + IP + navegador)`.
  Un voto por encuesta y huella. La huella cambia cada día; las encuestas siguen siendo "no científicas"
  (se avisa en el recuadro).
- Visitas: se cuentan desde el servidor, una por visitante y publicación al día.

## Verificación en dos pasos y cookies (PR `seguridad/mfa-y-cookies`)
Variable nueva: `REQUIRE_ADMIN_MFA` (apagada por defecto). No hay migración que aplicar en este PR.

Qué cambia al desplegar:
- Quien ya tenga un factor TOTP debe escribir el código al entrar (`/admin/login/mfa`).
- Cualquier admin puede activarlo en `/admin/login/mfa` (botón "Activar verificación en dos pasos").
- Las cookies de sesión pasan a `HttpOnly`, `SameSite=Lax` y `Secure` (en producción).
- Las imágenes y videos se suben con URLs firmadas creadas en el servidor.

Plan para exigir MFA a todos:
1. En Supabase → Authentication → Multi-Factor: TOTP activado (viene activado por defecto).
2. Cada admin entra a `/admin/login/mfa` y lo activa.
3. En Vercel: `REQUIRE_ADMIN_MFA=true` y volver a desplegar.
4. Solo entonces, la migración en `supabase/pendientes/NO_APLICAR_HASTA_QUE_TODOS_LOS_ADMINS_TENGAN_MFA__is_admin_aal2.sql`
   (instrucciones dentro del archivo). Con ella la base también exige el segundo factor.

Recuperación si un admin pierde el celular:
1. Otra persona con acceso a Supabase entra a Dashboard → Authentication → Users.
2. Abre el usuario → sección "Multi-Factor Authentication" (factores) → elimina el factor TOTP.
3. Si `REQUIRE_ADMIN_MFA=true`, el admin entra con su contraseña y vuelve a activarlo con el celular nuevo.
4. Recomendado: que al menos dos personas tengan acceso al Dashboard de Supabase, con su propio MFA.

CSP: sigue en modo de prueba (`Content-Security-Policy-Report-Only`). Antes de pasarla a modo de
cumplimiento hay que revisar los avisos en la consola del navegador durante unos días y decidir si
usar nonces (vuelve dinámicas las páginas) o `'unsafe-inline'` en `script-src`. Ver `next.config.ts`.
