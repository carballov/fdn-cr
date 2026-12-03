import { createClient } from "@supabase/supabase-js";

// Cliente de solo lectura para páginas públicas (sin cookies, permite caché).
export function publicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
