"use server";
import { writeClient } from "@/lib/supabase/service";
import { allow, TOO_MANY } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";
import { BOT_CHECK_FAILED, verifyTurnstile } from "@/lib/turnstile";

export type ContactState = { ok: boolean; error?: string; fields?: Record<string, string> };

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const trap = String(formData.get("website") ?? "");
  const fields = { name, email, subject, message };

  // Campo trampa: los bots lo llenan, las personas no lo ven.
  if (trap) return { ok: true };

  if (!name || name.length > 120) return { ok: false, error: "Escriba su nombre.", fields };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200)
    return { ok: false, error: "Revise el correo electrónico.", fields };
  if (subject.length > 200) return { ok: false, error: "El asunto es demasiado largo.", fields };
  if (message.length < 5 || message.length > 5000)
    return { ok: false, error: "El mensaje debe tener entre 5 y 5000 caracteres.", fields };

  const { ip } = await clientInfo();
  if (!(await verifyTurnstile(formData, ip))) return { ok: false, error: BOT_CHECK_FAILED, fields };
  if (!(await allow("contact", ip))) return { ok: false, error: TOO_MANY, fields };

  const { error } = await writeClient().from("messages").insert({ name, email, subject, message });
  if (error) {
    console.error("[contacto]", error.message);
    return { ok: false, error: "No se pudo enviar el mensaje. Intente de nuevo en unos minutos.", fields };
  }
  return { ok: true };
}
