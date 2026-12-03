import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar al panel",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="flex-1 flex items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-sm bg-white rounded-xl p-6 shadow-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <Image src="/img/logo-oscuro.webp" alt="" width={72} height={72} className="rounded-full" />
          <h1 className="font-display font-black text-2xl mt-3">Panel de FDN</h1>
          <p className="text-sm text-neutral-600">Solo para administración</p>
        </div>
        <LoginForm />
        <Link href="/" className="block text-center text-sm text-neutral-600 mt-6 hover:text-rojo">
          ← Volver al sitio
        </Link>
      </div>
    </main>
  );
}
