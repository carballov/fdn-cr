import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "../login/AuthShell";
import { RecoverForm } from "./Form";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false, follow: false } };

export default function Recuperar() {
  return (
    <AuthShell title="Recuperar contraseña" subtitle="Le enviaremos un enlace para crear una contraseña nueva">
      <RecoverForm />
      <Link href="/admin/login" className="block text-center text-sm text-neutral-600 mt-6 hover:text-rojo">
        ← Volver a entrar
      </Link>
    </AuthShell>
  );
}
