import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJuego, juegos } from "@/lib/juegos";
import { getMatches } from "@/lib/matches";
import { Trivia } from "@/components/juegos/Trivia";
import { Ordenar } from "@/components/juegos/Ordenar";
import { RetoDiario } from "@/components/juegos/RetoDiario";
import { QuienSoy } from "@/components/juegos/QuienSoy";
import { CualPrimero } from "@/components/juegos/CualPrimero";
import { Campeones } from "@/components/juegos/Campeones";
import { Pronostico } from "@/components/juegos/Pronostico";

export const revalidate = 900;

export function generateStaticParams() {
  return juegos.map((j) => ({ juego: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/juegos/[juego]">): Promise<Metadata> {
  const j = getJuego((await params).juego);
  if (!j) return { title: "Juego no encontrado" };
  return { title: `${j.nombre} · Juegos FDN`, description: j.resumen, alternates: { canonical: `/juegos/${j.slug}` } };
}

export default async function JuegoPage({ params }: PageProps<"/juegos/[juego]">) {
  const j = getJuego((await params).juego);
  if (!j) notFound();

  let contenido: React.ReactNode;
  switch (j.slug) {
    case "trivia": contenido = <Trivia />; break;
    case "ordene-la-historia": contenido = <Ordenar />; break;
    case "reto-diario": contenido = <RetoDiario />; break;
    case "quien-soy": contenido = <QuienSoy />; break;
    case "cual-paso-primero": contenido = <CualPrimero />; break;
    case "campeones": contenido = <Campeones />; break;
    case "pronostico": {
      const m = await getMatches();
      contenido = <Pronostico upcoming={m?.upcoming ?? []} recent={m?.recent ?? []} />;
      break;
    }
    default: notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav aria-label="Migas de pan" className="text-sm">
        <Link href="/juegos" className="text-rojo hover:underline">← Juegos FDN</Link>
      </nav>
      <h1 className="rotulo mt-3 text-3xl border-b-2 border-ink pb-2">{j.nombre}</h1>
      <p className="mt-3 text-neutral-700">{j.resumen}</p>
      <section aria-label={j.nombre} className="mt-6 rounded-lg bg-ink p-5 text-white sm:p-6">
        {contenido}
      </section>
      <nav aria-label="Otros juegos" className="mt-8">
        <h2 className="font-display font-black text-lg">Otros juegos</h2>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm font-semibold">
          {juegos.filter((x) => x.slug !== j.slug).map((x) => (
            <li key={x.slug}>
              <Link href={`/juegos/${x.slug}`} className="block rounded-full border border-neutral-300 px-3 py-1.5 hover:border-rojo">{x.nombre}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
