# Cómo pedir la reconfirmación a los suscriptores actuales

> ⚠️ **Este script se corre UNA SOLA VEZ.** No lo repita: cada persona debe recibir un solo correo de reconfirmación.

## 1. Qué hace y por qué

Desde el PR 3, el boletín solo se envía a personas que **confirmaron** su correo (doble confirmación). Quienes se suscribieron antes nunca confirmaron, así que hoy **no reciben el boletín**.

Este script les manda **un único correo** con el botón «Sí, quiero seguir recibiendo el boletín»:
- Quien toca el botón (y luego «Confirmar suscripción» en la página) vuelve a recibir el boletín.
- Quien no hace nada no recibe más correos.

Así FDN tiene constancia de que cada persona aceptó recibir el boletín, como pide la **Ley 8968** de Protección de Datos Personales de Costa Rica.

El script **solo lee** la lista de suscriptores. No cambia ni borra nada en la base de datos.

## 2. Qué tiene que estar listo antes

1. **El PR 3 fusionado y desplegado** en Vercel.
2. **Las migraciones aplicadas** en Supabase (SQL Editor), en este orden:
   - `supabase/migrations/20261205010000_boletin_doble_opt_in.sql`
   - `supabase/migrations/20261205010500_plazo_reconfirmacion.sql`

   La segunda da a los suscriptores actuales **30 días, contados desde que se aplica,** para confirmar. Aplíquela **el mismo día** en que vaya a correr el script.
3. **El archivo `.env.local`** en la carpeta del proyecto, en su computadora, con estas líneas (los valores los copia del panel de Supabase y de Resend):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://hfmovjrzugcserwjbwjf.supabase.co
   SUPABASE_SECRET_KEY=...
   RESEND_API_KEY=...
   NEWSLETTER_FROM=FDN Costa Rica <boletin@su-dominio>
   FDN_DIRECCION=Dirección postal de FDN, San José, Costa Rica
   ```

   - **Nunca** pegue estas claves en un chat, un correo ni en GitHub. El archivo `.env.local` no se sube al repositorio.
   - `FDN_DIRECCION` reemplaza el marcador `<Dirección FDN Costa Rica>` del pie del correo. Los correos masivos deben llevar una dirección física.
   - Si no tiene Resend, puede usar Gmail con `GMAIL_USER` y `GMAIL_APP_PASSWORD` en lugar de `RESEND_API_KEY` y `NEWSLETTER_FROM`. Gmail permite unos 500 correos por día.
4. **Node.js 20.12 o más reciente** instalado. Para ver la versión, escriba `node -v` en la terminal.
5. Haber corrido `npm install` en la carpeta del proyecto al menos una vez.

## 3. Primero, la prueba con un solo correo

Abra la terminal en la carpeta del proyecto y escriba (cambie el correo por el suyo):

```
TEST_TO=su-correo@ejemplo.com npx tsx scripts/reconfirmar-suscriptores.ts
```

En Windows (PowerShell):

```
$env:TEST_TO="su-correo@ejemplo.com"; npx tsx scripts/reconfirmar-suscriptores.ts
```

Esto manda **un solo correo, a usted**, y no escribe a ningún suscriptor. Revise:
- que llegue a la bandeja de entrada y no a spam;
- que se vea bien en el celular y en la computadora;
- que el remitente y la dirección del pie sean correctos.

Los enlaces del correo de prueba son de ejemplo. Si toca el botón, la página dirá que el enlace no es válido, y eso es lo esperado: así la prueba no confirma ni da de baja a nadie real.

> En PowerShell, antes del envío real cierre la terminal o escriba `Remove-Item Env:TEST_TO`. Si no, el siguiente comando seguirá en modo de prueba.

## 4. El envío real (una sola vez)

Cuando la prueba se vea bien:

```
npx tsx scripts/reconfirmar-suscriptores.ts
```

- Envía un correo por persona, uno tras otro, con medio segundo de pausa entre cada uno.
- Con 100 personas tarda menos de 2 minutos.
- No cierre la terminal hasta que aparezca el **Resumen**.

> **Más de 100 suscriptores y plan gratuito de Resend:** ese plan permite 100 correos por día y los que pasen el límite fallarán. Antes de correr el script, suba temporalmente al plan pago de Resend, o use Gmail si son menos de 500.

## 5. Cómo leer lo que aparece en pantalla

```
Proveedor de correo: Resend
Suscriptores sin confirmar con enlace vigente: 87
[1/87] enviado a ana***
[2/87] FALLÓ jos***: Resend 429: ...
...
──── Resumen ────
Sin confirmar: 87
Enviados:      86
Fallidos:      1
Correos que fallaron: jos***
```

- **Proveedor de correo:** dice si se usa Resend o Gmail.
- **Suscriptores sin confirmar con enlace vigente:** a cuántas personas se les va a escribir.
- **enviado a ana\*\*\*:** solo se muestran las 3 primeras letras de cada correo, por privacidad.
- **FALLÓ:** ese correo no salió. El script sigue con los demás. El texto después de los dos puntos dice el motivo, por ejemplo «429» (límite de envíos) o «403» (dominio sin verificar).
- **Resumen:** los totales. Si hubo fallos, anote las letras que aparecen y pida ayuda técnica. **No vuelva a correr el script completo**, porque los demás recibirían el correo dos veces.
- Si aparece **«Error: Falta SUPABASE_SECRET_KEY»** o **«Faltan columnas en la base»**, no se envió nada: revise el punto 2.

## 6. Qué pasa con quienes no confirman

- Su enlace deja de funcionar a los 30 días de aplicada la migración `20261205010500`.
- No reciben el boletín. Si más adelante quieren volver, se suscriben de nuevo en `/boletin`.
- Pasados los 30 días, puede borrarlos de la lista con el paso **3** del archivo `supabase/revision/opcional_confirmar_suscriptores_actuales.sql`, en el SQL Editor de Supabase:
  - primero corra la consulta que los cuenta;
  - luego, si está de acuerdo, la que los borra.
  - Antes descargue un respaldo desde el panel (Respaldo). Borrar no se puede deshacer.

## 7. Recuerde

**Una sola vez.** Si tiene dudas sobre si el script ya se corrió, **no lo corra**: revise en el panel de Resend (Emails) si ya salieron los correos con el asunto «FDN Costa Rica: confirma que sigues queriéndonos recibir».
