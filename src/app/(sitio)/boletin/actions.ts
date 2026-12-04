"use server";
import { publicClient } from "@/lib/supabase/public";

export type SubState = { ok?: boolean; error?: string };

export async function subscribe(_prev: SubState, formData: FormData): Promise<SubState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (formData.get("website")) return { ok: true };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { error: "Revise el correo." };
  const { error } = await publicClient().from("subscribers").insert({ email });
  // Si ya estaba suscrito (correo repetido) también respondemos que quedó listo.
  if (error && error.code !== "23505") {
    console.error("[boletin]", error.message);
    return { error: "No se pudo suscribir. Intente de nuevo." };
  }
  return { ok: true };
}
