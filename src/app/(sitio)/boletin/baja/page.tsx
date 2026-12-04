import type { Metadata } from "next";
import { UnsubscribeForm } from "./Form";

export const metadata: Metadata = { title: "Darse de baja del boletín", robots: { index: false, follow: false } };

export default function Baja() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="rotulo text-3xl">Darse de baja</h1>
      <p className="mt-4 text-neutral-700">Escriba su correo y dejará de recibir el boletín de FDN.</p>
      <div className="mt-6"><UnsubscribeForm /></div>
    </div>
  );
}
