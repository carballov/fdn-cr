<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Proyecto FDN Costa Rica

Antes de cambiar algo, lea `docs/PROYECTO.md` completo (contexto, reglas, mapa del código, base de datos y pendientes).

Reglas mínimas:
- No inventar datos reales; usar `PENDIENTE: …` (`<Pendiente>`).
- Secretos solo en variables de entorno. Nunca la clave `service_role` en el código.
- RLS en toda tabla. Cambios de esquema solo con un archivo nuevo en `supabase/migrations/`.
- Trabajar en una rama propia y abrir un pull request; no hacer push directo a `main` (es producción).
- Commits pequeños en español. Pedir confirmación antes de cualquier acción destructiva.
- Antes de entregar: `npx tsc --noEmit`, `npm run lint`, `npm run build`, y probar en escritorio y celular.
