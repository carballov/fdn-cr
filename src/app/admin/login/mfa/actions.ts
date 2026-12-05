"use server";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { allow, TOO_MANY } from "@/lib/ratelimit";

export type MfaState = { error?: string };
export type EnrollData = { factorId?: string; qr?: string; secret?: string; error?: string };

const CODE_RE = /^\d{6}$/;

// Paso 1 de la activación: crea un factor TOTP nuevo y devuelve el código QR.
export async function startEnroll(): Promise<EnrollData> {
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  // Borra intentos de activación que quedaron a medias (factores sin verificar).
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer: "FDN Costa Rica",
    friendlyName: `FDN ${new Date().toISOString().slice(0, 10)}`,
  });
  if (error || !data) {
    console.error("[mfa] enroll:", error?.message);
    return { error: "No se pudo iniciar la activación. Revise que MFA (TOTP) esté activado en Supabase." };
  }
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

// Verifica el código de 6 dígitos (al entrar o al terminar la activación).
export async function verifyMfa(_prev: MfaState, formData: FormData): Promise<MfaState> {
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  const requested = String(formData.get("factorId") ?? "");
  if (!CODE_RE.test(code)) return { error: "Escriba los 6 números que muestra la aplicación." };
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  if (!(await allow("mfa", user.id))) return { error: TOO_MANY };

  // El factor se toma de la cuenta (no se confía en el formulario): el verificado o el que se está activando.
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const all = (factors?.all ?? []).filter((f) => f.factor_type === "totp");
  const factor = all.find((f) => f.status === "verified") ?? all.find((f) => f.id === requested);
  if (!factor) return { error: "No hay un factor para verificar. Vuelva a empezar." };

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (error) return { error: "Código incorrecto o vencido. Intente con el código nuevo." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene permisos de administración." };
  }
  redirect("/admin");
}
