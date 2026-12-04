import type { Metadata } from "next";
import Link from "next/link";
import { TokenForm } from "../TokenForm";

export const metadata: Metadata = { title: "Confirmar suscripción", robots: { index: false, follow: false } };

export default async function Confirmar({ searchParams }: PageProps<"/boletin/confirmar">) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="rotulo text-3xl">Confirmar suscripción</h1>
      {token ? (
        <>
          <p className="mt-4 text-neutral-700">Toque el botón para empezar a recibir el boletín semanal de FDN.</p>
          <div className="mt-6"><TokenForm token={token} kind="confirmar" /></div>
        </>
      ) : (
        <p className="mt-4 text-neutral-700">
          El enlace está incompleto. Abra el enlace del correo de confirmación o <Link href="/boletin" className="underline">suscríbase de nuevo</Link>.
        </p>
      )}
    </div>
  );
}
