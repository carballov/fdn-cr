"use server";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { site } from "@/lib/site";
import { allow, TOO_MANY } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";

export type RecoverState = { sent?: boolean; error?: string };

export async function requestReset(_prev: RecoverState, formData: FormData): Promise<RecoverState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Escriba un correo válido." };
  const { ip } = await clientInfo();
  if (!(await allow("reset", ip))) return { error: TOO_MANY };
  const supabase = await serverClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${site.url}/admin/auth/confirm?next=/admin/nueva-clave`,
  });
  if (error) {
    console.error("[recuperar]", error.message);
    if (error.status === 429) return { error: "Se enviaron demasiados correos. Espere unos minutos e intente de nuevo." };
  }
  // Por seguridad, la respuesta es la misma exista o no la cuenta.
  return { sent: true };
}

export type NewPasswordState = { error?: string };

export async function setNewPassword(_prev: NewPasswordState, formData: FormData): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 12) return { error: "La contraseña debe tener al menos 12 caracteres." };
  if (password !== confirm) return { error: "Las contraseñas no coinciden." };
  const supabase = await serverClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "No se pudo guardar la contraseña. Pida un enlace nuevo e intente otra vez." };
  redirect("/admin?ok=" + encodeURIComponent("Contraseña guardada. ¡Bienvenido al panel!"));
}
