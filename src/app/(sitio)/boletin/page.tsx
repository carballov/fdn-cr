import type { Metadata } from "next";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Boletín semanal",
  description: "Reciba cada semana en su correo lo más importante de FDN Costa Rica.",
  alternates: { canonical: "/boletin" },
};

export default function Boletin() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="rotulo text-3xl">Boletín semanal</h1>
      <p className="mt-4 text-lg text-neutral-700">
        Cada semana, lo más importante de la Liga Tica, el fútbol europeo y las selecciones, directo en su correo. Sin spam y
        puede darse de baja cuando quiera.
      </p>
      <div className="mt-6">
        <NewsletterForm />
      </div>
      <p className="mt-4 text-xs text-neutral-500">Usamos su correo solo para enviarle el boletín de FDN.</p>
    </div>
  );
}
