import "server-only";

// Cloudflare Turnstile (anti-bots). Desactivado si falta alguna de las dos claves.
export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

/** Verifica el token del formulario en el servidor. Devuelve true si es válido o si Turnstile está desactivado. */
export async function verifyTurnstile(formData: FormData, ip: string): Promise<boolean> {
  if (!turnstileEnabled()) return true;
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
    if (ip && ip !== "desconocida") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store" });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("[turnstile] rechazado:", data["error-codes"]);
    return Boolean(data.success);
  } catch (e) {
    // Si Cloudflare no responde, se rechaza: el formulario puede reintentarse.
    console.error("[turnstile] error al verificar:", e);
    return false;
  }
}

export const BOT_CHECK_FAILED = "No pudimos verificar que no es un robot. Recargue la página e intente de nuevo.";
