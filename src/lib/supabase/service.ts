import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { publicClient } from "./public";

// Cliente de servidor con la clave secreta (SUPABASE_SECRET_KEY, formato sb_secret_...).
// Salta RLS: usar SOLO en server actions / rutas para operaciones puntuales y validadas.
// "server-only" hace fallar el build si alguien lo importa desde un componente del navegador.
let cached: SupabaseClient | null | undefined;

export function serviceClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  cached = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return cached;
}

// Para escrituras públicas (contacto, boletín). Si aún no existe la clave secreta,
// usa el cliente anónimo: funciona mientras la base conserve las políticas antiguas
// (antes de aplicar la migración 20261205000000). Ver orden de despliegue en docs.
let warned = false;
export function writeClient(): SupabaseClient {
  const svc = serviceClient();
  if (svc) return svc;
  if (!warned) {
    console.warn("[supabase] Falta SUPABASE_SECRET_KEY: se usa el cliente anónimo (dejará de funcionar tras la migración de endurecimiento).");
    warned = true;
  }
  return publicClient();
}
