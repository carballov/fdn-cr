import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminMfa, serverClient } from "@/lib/supabase/server";
import { signOut } from "../actions";
import { AuthShell } from "../AuthShell";
import { EnrollForm, VerifyForm } from "./MfaForms";

export const metadata: Metadata = { title: "Verificación en dos pasos", robots: { index: false, follow: false } };

export default async function Mfa() {
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") redirect("/admin");
  const hasFactor = aal?.nextLevel === "aal2";
  return (
    <AuthShell title="Verificación en dos pasos" subtitle={user.email ?? ""}>
      {hasFactor ? <VerifyForm /> : <EnrollForm required={requireAdminMfa()} />}
      <div className="mt-6 flex justify-between text-sm text-neutral-600">
        <form action={signOut}>
          <button type="submit" className="hover:text-rojo">Salir</button>
        </form>
        {!hasFactor && !requireAdminMfa() && (
          <Link href="/admin" className="hover:text-rojo">Ahora no, ir al panel</Link>
        )}
      </div>
      {hasFactor && (
        <p className="mt-4 text-xs text-neutral-500">¿Perdió el celular? Pida a otro administrador que quite su factor en Supabase (ver docs/SEGURIDAD.md).</p>
      )}
    </AuthShell>
  );
}
