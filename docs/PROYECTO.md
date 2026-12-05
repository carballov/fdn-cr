# FDN Costa Rica — documento del proyecto

Última actualización: 4 de diciembre de 2026 (commit `a6e7625` + este documento).
Sitio en producción: https://fdn-cr.vercel.app
Repositorio: https://github.com/carballov/fdn-cr (rama `main` = producción)

---

## 1. Qué es y para qué sirve

**FDN Costa Rica** (Fútbol • Debate • Noticias) es un medio digital de fútbol fundado el **20 de octubre de 2026** por:

- **Gabriel Sarceño** — Fundador y jefe de contenido audiovisual.
- **Isaac Vargas** — Cofundador y jefe de Redacción.

Ambos son estudiantes avanzados de Periodismo en la Universidad Latina de Costa Rica. El sitio existe, sobre todo, para que **Gabriel pueda acreditarse como periodista**: tiene que verse serio y creíble ante una entidad evaluadora (identidad clara, trabajo publicado con fechas, firma de autor, datos de contacto verificables, línea editorial y política de correcciones).

Misión: "Informar con información verificada sobre todas las noticias del fútbol nacional e internacional."
Cobertura: Liga Tica, Liga de Ascenso, juveniles (U-12 a U-20, sin U-18), fútbol femenino (Primera División), fútbol europeo y selecciones.

### Datos reales confirmados (no inventar otros)

| Dato | Valor |
|---|---|
| Correo | futboldebateynoticias@gmail.com |
| Teléfono / WhatsApp | +506 7219 8165 |
| Instagram / TikTok | @fdn_cr |
| YouTube | @FDN_CR (canal `UCuqfKf1Z8OnPCmJ-dMtFYGg`) |
| X | @FDN_CR |
| Facebook | https://www.facebook.com/share/1G5o7JmgjP/ |
| Instagram personal | Gabriel: sarceno_periodista · Isaac: isaac.vh_periodista |
| Patrocinador 1 | HSF (logística de exportación), +506 8831 1883 |
| Patrocinador 2 | Multiservicios González y Top Security González, +506 6380 6727, IG topsecuritygonzalez |
| Estadios visitados | Ricardo Saprissa Aymá, Carlos Alvarado, Juan Gobán Quirós, Estadio Nacional (del Nacional no hay videos) |

Todo lo central está en `src/lib/site.ts`.

---

## 2. Reglas de trabajo (obligatorias)

1. **Nunca inventar datos reales** (biografías, redes, correos, teléfonos, artículos, logros, fechas). Si falta algo, mostrar un marcador visible `PENDIENTE: …` (componente `<Pendiente>`) y anotarlo en la lista de pendientes.
2. Todo texto redactado por la IA (bios, textos editoriales, notas) es **contenido sugerido**: queda marcado como propuesta hasta que Gabriel e Isaac lo aprueben (`bio_draft`, `editorial.isDraft`).
3. **Secretos solo en variables de entorno**, nunca en el repositorio. `.gitignore` ya ignora `.env*` (excepto `.env.example`).
4. **Row Level Security siempre activa**: el público solo lee lo publicado; solo el admin escribe.
5. **Commits pequeños con mensajes claros en español.**
6. **Pedir confirmación antes de algo destructivo o difícil de revertir**: borrar tablas o datos, force push, cambiar el dominio, comprar algo.
7. Todo el contenido del sitio en **español** (de Costa Rica, trato de "usted" en la interfaz).
8. Mobile-first, accesibilidad (WCAG 2 AA: contraste, foco visible, etiquetas), SEO (metadatos y Open Graph).
9. **Protección de menores** en juveniles: nombre, imagen o entrevistas de menores solo con permiso de padres, madres, encargados o del club; nunca colegio ni domicilio.
10. Gabriel prefiere no mostrar de qué equipo es (objetividad). Isaac sí dice que es florense. Respetar eso en cualquier texto.

### Cómo se trabaja con el cliente

- Se proponen mejoras en rondas de **exactamente 10**, numeradas de forma continua (la última propuesta fue la ronda 4, números 32–41; la próxima empieza en 42). Formato:
  `**N. Nombre** — Categoría` / Qué es / Valor / Esfuerzo (bajo/medio/alto). Luego 1 a 3 preguntas.
- Se implementa **solo** lo que el cliente pide con "implementa N, M…".
- Después de implementar: probar en navegador (escritorio y celular), revisar consola, commit, deploy, reportar qué quedó listo y qué quedó pendiente.

---

## 3. Stack

- **Next.js 16.5** (App Router) + **React 19.3** + **TypeScript**. OJO: esta versión trae cambios respecto a versiones anteriores (ver `AGENTS.md` y `node_modules/next/dist/docs/`):
  - `src/proxy.ts` reemplaza a `middleware.ts`.
  - `params` y `searchParams` son Promesas; se tipan con los helpers globales `PageProps<"/ruta/[x]">` y `LayoutProps` (se generan con `npx next typegen`).
  - `cacheComponents` está desactivado: se usa el modelo clásico (`export const revalidate = N`, `revalidatePath` en server actions).
- **Tailwind CSS v4** (`@theme` en `src/app/globals.css`, plugin `@tailwindcss/typography`). Colores: `ink` (negro), `rojo` (#d7121f), `papel`. Fuentes: Inter y Archivo (`@fontsource-variable`).
- **Supabase**: Postgres + Auth + Storage (bucket `media`). Clientes en `src/lib/supabase/` (`public.ts` anónimo, `server.ts` con sesión y `adminClient()`, `browser.ts`).
- **Vercel**: deploy automático en cada push a `main`; Web Analytics; Cron diario (`vercel.json`) que importa videos de YouTube.
- Editor de texto: **Tiptap v3**. Imágenes se comprimen a WebP en el navegador (`browser-image-compression`). HTML se limpia con `sanitize-html`.
- Boletín por **Gmail SMTP** (`nodemailer`).
- Datos de fútbol: APIs públicas de ESPN (tabla `crc.1` y calendario/resultados), cache 1 h / 15 min.

### Comandos

```bash
npm install
cp .env.example .env.local   # y llenar valores (ver sección 7)
npm run dev                  # http://localhost:3000
npm run build && npm start   # verificar producción
npx tsc --noEmit && npm run lint
```

---

## 4. Mapa del código

### Sitio público — `src/app/(sitio)/`
| Ruta | Qué es |
|---|---|
| `/` | Portada: destacada, recientes, tabla compacta, videos |
| `/articulos`, `/articulos/[slug]` | Publicaciones y nota individual (`ArticleView`, con imagen OG propia) |
| `/categoria/[slug]`, `/tema/[slug]` | Por categoría y por etiqueta (equipos, jugadores, temas) |
| `/liga-tica` | Tabla de posiciones, resultados y calendario (ESPN), historia interactiva y trivia (`src/lib/historia.ts`) |
| `/equipos` | Equipos de Primera (etiquetas con `espn_name`) |
| `/mas-futbol`, `/mas-futbol/[seccion]`, `/mas-futbol/juveniles/[categoria]` | Ascenso, juveniles por categoría (u12…u20), femenino. Config en `src/lib/secciones.ts`, vista en `SeccionView` |
| `/videos` | Galería con filtros por plataforma, paginada de 12 |
| `/estadios`, `/estadios/[slug]` | Galería de estadios con su contenido |
| `/autor/[slug]` | Perfil, notas y videos de cada periodista |
| `/sobre` | Misión, Nuestra historia (PENDIENTE), línea editorial, principios, correcciones, equipo |
| `/contacto` | Datos, equipo y formulario (guarda en `messages`, con honeypot) |
| `/patrocinio`, `/prensa` | Formatos de patrocinio y kit de prensa |
| `/boletin`, `/boletin/baja` | Suscripción y baja |
| `/buscar` | Búsqueda en español sin tildes (RPC `search_posts`) |
| `/portafolio/[slug]` | Portafolio imprimible en PDF (fuera del layout del sitio) |
| `/rss.xml`, `/news-sitemap.xml`, `/sitemap.xml`, `/robots.txt` | SEO y sindicación |
| `/api/cron/youtube` | Cron (Bearer `CRON_SECRET`) que importa el feed del canal |

Menú: `src/components/Header.tsx` (`navLinks`), `NavDropdown.tsx` (desplegable "Más fútbol") y `MobileMenu.tsx`.

### Panel de administración — `src/app/admin/`
- `/admin/login`, `/admin/recuperar`, `/admin/nueva-clave`, `/admin/auth/confirm` (Supabase Auth por correo).
- `src/proxy.ts` protege todo `/admin` salvo login/recuperar/auth y agrega `X-Robots-Tag: noindex`.
- Panel `(panel)/`: lista de publicaciones + lecturas, editor (`publicaciones/PostEditor.tsx`: tipo de nota, autor, etiquetas, portada, Tiptap con imagen y video, encuesta, fe de erratas, estadio, en vivo, autoguardado de borradores cada 30 s, vista previa), videos, equipo (autores y bios), etiquetas, en vivo (`envivo/[id]`), mensajes, boletín, respaldo JSON y CSV de suscriptores.
- Toda escritura pasa por server actions en `src/app/admin/actions.ts`, que verifican `adminClient()` (RPC `is_admin`). RLS lo vuelve a verificar en la base.

### Librerías — `src/lib/`
`site.ts` (config y textos), `data.ts` (todas las lecturas públicas; nunca rompen la página si la base falla), `format.ts` (fechas es-CR, slugify, minutos de lectura), `sanitize.ts`, `embed.ts` (YouTube/TikTok/Instagram), `upload.ts`, `standings.ts`, `matches.ts`, `historia.ts`, `secciones.ts`, `newsletter.ts`.

---

## 5. Base de datos (Supabase)

- Proyecto: `hfmovjrzugcserwjbwjf` (región us-east-1). URL: `https://hfmovjrzugcserwjbwjf.supabase.co`
- Esquema completo: `supabase/migrations/*.sql` (en orden). Datos de referencia (categorías, etiquetas, estadios, autores): `supabase/seed.sql`.
- Tablas: `admins`, `categories`, `posts`, `authors`, `videos`, `messages`, `tags`, `post_tags`, `video_tags`, `stadiums`, `polls`, `poll_votes`, `post_views`, `subscribers`, `live_entries`, `app_secrets`.
- Funciones clave: `is_admin()`, `search_posts(q)`, `register_view`, `vote_poll`, `poll_results`, `import_youtube_video` (usa token de `app_secrets`), `unsubscribe_newsletter`.
- Storage: bucket público `media` (lectura pública, escritura solo admin, máx. 50 MB).
- Estado al 4/12/2026: 0 publicaciones (Gabriel aún no publica la primera), 40 videos (YouTube, shorts, TikTok), 0 suscriptores, 0 mensajes.
- Cambios de esquema: **siempre** con un archivo nuevo en `supabase/migrations/` (nombre `AAAAMMDDHHMMSS_descripcion.sql`), solo cambios aditivos, y con RLS en toda tabla nueva.

---

## 6. Despliegue

- Vercel, proyecto `fdn-cr`, conectado a GitHub. Push a `main` = producción. Push a cualquier otra rama = vista previa con su propio enlace.
- Variables en Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `YOUTUBE_CHANNEL_ID`, `GMAIL_USER`, `CRON_SECRET` (sensible), y falta `GMAIL_APP_PASSWORD`.
- Supabase Auth: Site URL `https://fdn-cr.vercel.app`, redirect `https://fdn-cr.vercel.app/**`. Si se agrega dominio propio o se prueba en vistas previas, agregar esas URLs a los redirects.

---

## 7. Variables de entorno

Ver `.env.example`. Para desarrollo local bastan las tres públicas:

```
NEXT_PUBLIC_SUPABASE_URL=https://hfmovjrzugcserwjbwjf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xhPhgSWVRdnaX7L5aH4GbQ_qKNJQYtK
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

(La clave `sb_publishable_…` es pública por diseño: va en el navegador y está protegida por RLS.)

Opcionales: `YOUTUBE_CHANNEL_ID`, `CRON_SECRET` (cron), `GMAIL_USER` + `GMAIL_APP_PASSWORD` (boletín).

**Nunca** usar la clave `service_role` en el código del sitio.

---

## 8. Pendientes

### Contenido que deben dar Gabriel e Isaac
- Respuestas para **"Nuestra historia"** (en `src/lib/site.ts`, arreglo `historia`): cómo se conocieron; nombre y qué pasó con el primer proyecto; qué cambió para retomarlo; por qué el nombre FDN y quién lo propuso; primer contenido publicado; qué quieren que sea FDN en cinco años.
- Aprobar las dos **bios** (están como propuesta; en el panel → Equipo → "Bio aprobada").
- Aprobar los **textos editoriales** (`editorial.isDraft` en `site.ts`) y los formatos de patrocinio.
- Confirmar las categorías juveniles (se usaron U-12, U-13, U-14, U-15, U-16, U-17, U-19 y U-20).
- Equipos de la Primera División femenina que seguirán (para crear sus etiquetas/páginas).
- La primera nota escrita (el sitio aún no tiene publicaciones).

### Acciones del cliente
- Contraseña de aplicación de Gmail → variable `GMAIL_APP_PASSWORD` en Vercel (instrucciones en el panel → Boletín).
- Enlace del canal de WhatsApp → `site.whatsappChannel`.
- Decidir dominio propio (fdncr.com estaba disponible a ~USD 12/año). No comprar sin confirmación.
- Borrar el proyecto sobrante "fdncrlarping" en Vercel.
- Logo PNG transparente de Top Security (el actual tiene restos de fondo).
- Gabriel define la contraseña del admin desde `/admin/recuperar`.

### Juegos FDN (mejoras 42–46, PR #12)
- Sección `/juegos`: reto diario, trivia por niveles, ¿quién soy?, ordene la historia, ¿cuál pasó primero?, campeones y pronóstico.
- Datos en `src/lib/historia.ts` (24 momentos y 34 preguntas con fuente), `src/lib/quiensoy.ts`, `src/lib/campeones.ts` (solo campeonatos en que coinciden dos fuentes).
- Pendiente de decisión: tabla de posiciones entre lectores del pronóstico (requiere cuentas de lectores; choca con apagar el registro en Supabase) y la idea de premios con entradas a partidos.

### Ronda 4 de mejoras (propuesta, NO aprobada)
32 notas desde video · 33 firma de autor en videos · 34 galería de fotos · 35 predicciones · 36 ficha del partido · 37 agenda · 38 insignia de verificación · 39 notificaciones · 40 trabaje con nosotros · 41 reporte mensual.

---

## 9. Historial

| Commit | Qué |
|---|---|
| inicial | Versión base: publicaciones, videos, contacto, panel |
| Ronda 1 (mejoras 1–11) | Equipo, autores, búsqueda, SEO, OG, patrocinadores |
| `413184b`, `f76380c` | Ronda 2 (12–21): fe de erratas, tipos de nota, visitas, boletín, encuestas, estadios, portafolio PDF, RSS/Google News, tabla automática, historia y trivia de la Liga Tica |
| `100d5bb` | Ronda 3 (22–31): resultados y calendario, videos en notas, importación de YouTube, kit de prensa, equipos y etiquetas, en vivo, respaldo, modo oscuro, boletín por Gmail |
| `1ad8c5b` | Más fútbol (ascenso, juveniles, femenino) y política de protección de menores |
| `a6e7625` | Juveniles por categoría, menú desplegable, Femenino con entrada propia, "Nuestra historia" |
