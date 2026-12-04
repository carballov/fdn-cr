"use server";
import { publicClient } from "@/lib/supabase/public";
import { writeClient } from "@/lib/supabase/service";

export type SubState = { ok?: boolean; error?: string };

export async function subscribe(_prev: SubState, formData: FormData): Promise<SubState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (formData.get("website")) return { ok: true };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { error: "Revise el correo." };
  const { error } = await writeClient().from("subscribers").insert({ email });
  // Si ya estaba suscrito (correo repetido) también respondemos que quedó listo.
  if (error && error.code !== "23505") {
    console.error("[boletin]", error.message);
    return { error: "No se pudo suscribir. Intente de nuevo." };
  }
  return { ok: true };
}

export async function unsubscribe(_prev: SubState, formData: FormData): Promise<SubState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Revise el correo." };
  const { error } = await publicClient().rpc("unsubscribe_newsletter", { p_email: email });
  if (error) return { error: "No se pudo procesar. Intente de nuevo." };
  return { ok: true };
}
