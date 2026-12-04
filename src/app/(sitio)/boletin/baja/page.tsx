import type { Metadata } from "next";
import { UnsubscribeForm } from "./Form";
import { TokenForm } from "../TokenForm";

export const metadata: Metadata = { title: "Darse de baja del boletín", robots: { index: false, follow: false } };

export default async function Baja({ searchParams }: PageProps<"/boletin/baja">) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="rotulo text-3xl">Darse de baja</h1>
      {token ? (
        <>
          <p className="mt-4 text-neutral-700">Toque el botón y dejará de recibir el boletín de FDN.</p>
          <div className="mt-6"><TokenForm token={token} kind="baja" /></div>
        </>
      ) : (
        <>
          <p className="mt-4 text-neutral-700">
            Use el enlace &quot;Darse de baja&quot; que viene al final de cada boletín, o escriba su correo y le enviaremos ese enlace.
          </p>
          <div className="mt-6"><UnsubscribeForm /></div>
        </>
      )}
    </div>
  );
}
