import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { AuthShell } from "../login/AuthShell";
import { NewPasswordForm } from "./Form";

export const metadata: Metadata = { title: "Contraseña nueva", robots: { index: false, follow: false } };

export default async function NuevaClave() {
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?error=enlace");
  return (
    <AuthShell title="Contraseña nueva" subtitle={user.email ?? ""}>
      <NewPasswordForm email={user.email ?? ""} />
    </AuthShell>
  );
}
