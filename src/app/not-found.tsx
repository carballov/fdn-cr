import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="sitio flex-1 flex flex-col">
    <Header />
    <main id="contenido" className="flex-1">
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="font-display font-black italic text-7xl text-rojo">404</p>
      <h1 className="font-display font-extrabold text-2xl mt-4">Esta página no existe</h1>
      <p className="text-neutral-600 mt-2">Puede que el enlace esté mal escrito o que la publicación se haya retirado.</p>
      <Link href="/" className="inline-block mt-6 bg-ink text-white px-5 py-3 rounded-md font-semibold hover:bg-rojo">
        Volver a la portada
      </Link>
    </div>
    </main>
    <Footer />
    </div>
  );
}
