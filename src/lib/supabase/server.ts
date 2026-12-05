import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookieOptions } from "./cookies";

// Cliente con la sesión del usuario (panel de administración).
export async function serverClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: sessionCookieOptions,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Llamado desde un Server Component: el proxy refresca la sesión.
          }
        },
      },
    },
  );
}

/** REQUIRE_ADMIN_MFA=true obliga a todo admin a usar un segundo factor (TOTP). Por defecto: apagado. */
export const requireAdminMfa = () => process.env.REQUIRE_ADMIN_MFA === "true";

type AdminStatus =
  | { status: "ok"; supabase: Awaited<ReturnType<typeof serverClient>>; user: { id: string; email?: string } }
  | { status: "mfa" } // es admin pero falta verificar (o activar) el segundo factor
  | { status: "none" };

// M-02: si el usuario tiene un factor activado, siempre se exige aal2 (no se puede saltar
// la verificación). Con REQUIRE_ADMIN_MFA=true se exige también a quien aún no lo activó.
export async function adminStatus(): Promise<AdminStatus> {
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "none" };
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const needsAal2 = requireAdminMfa() || aal?.nextLevel === "aal2";
  if (needsAal2 && aal?.currentLevel !== "aal2") return { status: "mfa" };
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return { status: "none" };
  return { status: "ok", supabase, user };
}

// Devuelve el cliente si el usuario actual es admin (con MFA cuando corresponde); si no, null.
export async function adminClient() {
  const s = await adminStatus();
  return s.status === "ok" ? { supabase: s.supabase, user: s.user } : null;
}

// Para páginas del panel: cada página valida por sí misma (no depende solo del layout).
export async function requireAdminPage() {
  const s = await adminStatus();
  if (s.status === "mfa") redirect("/admin/login/mfa");
  if (s.status !== "ok") redirect("/admin/login");
  return { supabase: s.supabase, user: s.user };
}
