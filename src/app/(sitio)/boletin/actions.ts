"use server";
import { publicClient } from "@/lib/supabase/public";
import { serviceClient, writeClient } from "@/lib/supabase/service";
import { buildConfirmEmail, buildUnsubscribeLinkEmail } from "@/lib/newsletter";
import { mailReady, sendOne } from "@/lib/mailer";
import { allow, TOO_MANY } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";
import { BOT_CHECK_FAILED, verifyTurnstile } from "@/lib/turnstile";

// pending = se envió (o se habría enviado) un correo con un enlace que la persona debe abrir.
export type SubState = { ok?: boolean; pending?: boolean; error?: string };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// 42703 = la columna no existe: la migración 20261205010000 aún no está aplicada.
const missingColumn = (e: { code?: string } | null) => e?.code === "42703";

export async function subscribe(_prev: SubState, formData: FormData): Promise<SubState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (formData.get("website")) return { ok: true, pending: true };
  if (!EMAIL_RE.test(email) || email.length > 200) return { error: "Revise el correo." };
  const { ip } = await clientInfo();
  if (!(await verifyTurnstile(formData, ip))) return { error: BOT_CHECK_FAILED };
  if (!(await allow("newsletter", ip))) return { error: TOO_MANY };
  const { error } = await writeClient().from("subscribers").insert({ email });
  // Si ya estaba suscrito (correo repetido) seguimos igual, sin revelar si existía.
  if (error && error.code !== "23505") {
    console.error("[boletin]", error.message);
    return { error: "No se pudo suscribir. Intente de nuevo." };
  }

  const svc = serviceClient();
  if (!svc) {
    console.warn("[boletin] Sin SUPABASE_SECRET_KEY no se puede enviar la confirmación.");
    return { ok: true };
  }
  const { data: sub, error: selErr } = await svc.from("subscribers").select("confirmed").eq("email", email).maybeSingle();
  if (missingColumn(selErr)) return { ok: true }; // comportamiento anterior (sin doble confirmación)
  if (selErr || !sub) {
    console.error("[boletin] lectura:", selErr?.message);
    return { error: "No se pudo suscribir. Intente de nuevo." };
  }
  if (sub.confirmed) return { ok: true, pending: true }; // misma respuesta: no revelamos quién está suscrito

  // Token nuevo en cada solicitud: invalida enlaces anteriores y reinicia el plazo de 14 días.
  const token = crypto.randomUUID();
  const { error: upErr } = await svc
    .from("subscribers")
    .update({ confirm_token: token, created_at: new Date().toISOString() })
    .eq("email", email)
    .eq("confirmed", false);
  if (upErr) {
    console.error("[boletin] token:", upErr.message);
    return { error: "No se pudo suscribir. Intente de nuevo." };
  }
  if (!mailReady()) {
    console.error("[boletin] Correo sin configurar: no se envió la confirmación.");
    return { error: "No pudimos enviar el correo de confirmación. Intente más tarde." };
  }
  try {
    await sendOne({ to: email, ...buildConfirmEmail(token) });
  } catch (e) {
    console.error("[boletin] confirmación:", e);
    return { error: "No pudimos enviar el correo de confirmación. Intente más tarde." };
  }
  return { ok: true, pending: true };
}

// Baja escribiendo el correo: enviamos el enlace personal a ese correo (I-07).
export async function unsubscribe(_prev: SubState, formData: FormData): Promise<SubState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Revise el correo." };
  const { ip } = await clientInfo();
  if (!(await allow("newsletter", ip))) return { error: TOO_MANY };
  const svc = serviceClient();
  if (svc) {
    const { data, error } = await svc.from("subscribers").select("unsubscribe_token").eq("email", email).maybeSingle();
    if (!missingColumn(error)) {
      if (error) {
        console.error("[boletin] baja:", error.message);
        return { error: "No se pudo procesar. Intente de nuevo." };
      }
      if (data?.unsubscribe_token && mailReady()) {
        try {
          await sendOne({ to: email, ...buildUnsubscribeLinkEmail(data.unsubscribe_token) });
        } catch (e) {
          console.error("[boletin] enlace de baja:", e);
          return { error: "No se pudo procesar. Intente de nuevo." };
        }
      }
      // Misma respuesta exista o no el correo.
      return { ok: true, pending: true };
    }
  }
  // Antes de la migración: baja directa por correo (comportamiento anterior).
  const { error } = await publicClient().rpc("unsubscribe_newsletter", { p_email: email });
  if (error) return { error: "No se pudo procesar. Intente de nuevo." };
  return { ok: true };
}

export async function unsubscribeByToken(_prev: SubState, formData: FormData): Promise<SubState> {
  const token = String(formData.get("token") ?? "");
  if (!UUID_RE.test(token)) return { error: "El enlace no es válido." };
  const { error } = await publicClient().rpc("unsubscribe_newsletter", { p_token: token });
  if (error) {
    console.error("[boletin] baja por enlace:", error.message);
    return { error: "No se pudo procesar. Intente de nuevo." };
  }
  // Si el enlace ya se usó, el resultado es el mismo: ese correo ya no está en la lista.
  return { ok: true };
}

export async function confirmSubscription(_prev: SubState, formData: FormData): Promise<SubState> {
  const token = String(formData.get("token") ?? "");
  if (!UUID_RE.test(token)) return { error: "El enlace no es válido." };
  const { data, error } = await publicClient().rpc("confirm_newsletter", { p_token: token });
  if (error) {
    console.error("[boletin] confirmar:", error.message);
    return { error: "No se pudo confirmar. Intente de nuevo." };
  }
  if (!data) return { error: "El enlace ya se usó o venció. Vuelva a suscribirse en /boletin para recibir uno nuevo." };
  return { ok: true };
}
