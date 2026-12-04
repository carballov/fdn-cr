"use server";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { allow, TOO_MANY } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";

export type LoginState = { error?: string; email?: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Escriba su correo y contraseña.", email };
  const { ip } = await clientInfo();
  if (!(await allow("login", ip)) || !(await allow("loginEmail", email.toLowerCase()))) return { error: TOO_MANY, email };

  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos.", email };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene permisos de administración.", email };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
