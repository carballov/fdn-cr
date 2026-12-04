// Validación de URLs que guarda el panel (portadas, fotos y videos subidos).

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return "";
  }
})();

const STORAGE_PREFIX = "/storage/v1/object/public/media/";

// Archivo del bucket "media" de este proyecto de Supabase.
export function isProjectStorageUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !!supabaseHost && u.hostname === supabaseHost && u.pathname.startsWith(STORAGE_PREFIX);
  } catch {
    return false;
  }
}

// Imagen permitida: Storage del proyecto o una ruta local /img/... (sin "..").
export function isAllowedImageUrl(value: string): boolean {
  if (/^\/img\/[A-Za-z0-9/_.-]+$/.test(value) && !value.includes("..")) return true;
  return isProjectStorageUrl(value);
}

// Devuelve el valor limpio, null si está vacío, o lanza "invalid" si no es válido.
export function cleanImageUrl(raw: string): string | null | "invalid" {
  const v = raw.trim();
  if (!v) return null;
  return isAllowedImageUrl(v) ? v : "invalid";
}
