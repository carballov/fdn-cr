import type { Metadata } from "next";
import { SavedList } from "./SavedList";

export const metadata: Metadata = {
  title: "Guardados",
  description: "Las publicaciones que guardó para leer después en este navegador.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/guardados" },
};

export default function Guardados() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Guardados</h1>
      <p className="mt-3 text-sm text-neutral-600">
        Se guardan solo en este navegador: no hace falta cuenta y nadie más los ve.
      </p>
      <SavedList />
    </div>
  );
}
