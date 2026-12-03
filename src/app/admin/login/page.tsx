import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "./AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar al panel",
  robots: { index: false, follow: false },
};

export default async function Login({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  return (
    <AuthShell title="Panel de FDN" subtitle="Solo para administración">
      {sp.error === "enlace" && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-rojo font-semibold">
          El enlace venció o ya se usó. Pida uno nuevo.
        </p>
      )}
      <LoginForm />
      <div className="mt-6 flex justify-between text-sm text-neutral-600">
        <Link href="/admin/recuperar" className="hover:text-rojo">¿Olvidó o no tiene contraseña?</Link>
        <Link href="/" className="hover:text-rojo">Volver al sitio</Link>
      </div>
    </AuthShell>
  );
}
