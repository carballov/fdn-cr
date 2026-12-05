import type { CookieOptionsWithName } from "@supabase/ssr";

// Opciones de las cookies de sesión (B-07).
// httpOnly: el navegador ya no necesita leer la sesión (las subidas usan URLs firmadas que
// genera el servidor), así que un XSS no puede robar el token del admin.
// secure: solo por HTTPS en producción (en localhost no hay HTTPS).
export const sessionCookieOptions: CookieOptionsWithName = {
  path: "/",
  sameSite: "lax",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};
