import type { Metadata } from "next";
import Link from "next/link";
import { juegos } from "@/lib/juegos";

export const metadata: Metadata = {
  title: "Juegos FDN",
  description: "Juegos de la historia del fútbol costarricense: reto diario, trivia por niveles, ¿quién soy?, ordene la historia, campeones y pronóstico de la jornada.",
  alternates: { canonical: "/juegos" },
};

export default function Juegos() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Juegos FDN</h1>
      <p className="mt-4 max-w-2xl text-lg text-neutral-700">
        ¿Cuánto sabe de la Liga Tica? Todos los datos de los juegos están verificados y cada respuesta muestra su fuente.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {juegos.map((j) => (
          <li key={j.slug}>
            <Link
              href={`/juegos/${j.slug}`}
              className="group flex h-full flex-col rounded-lg bg-ink p-5 text-white ring-rojo transition hover:ring-2 focus-visible:ring-2"
            >
              <span className="flex items-center gap-2">
                <span className="font-display font-black text-xl">{j.nombre}</span>
                {j.nuevo && <span className="rounded bg-rojo px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">Nuevo</span>}
              </span>
              <span className="mt-2 flex-1 text-white/85">{j.resumen}</span>
              <span className="mt-4 font-semibold text-white group-hover:underline">Jugar →</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-neutral-600">
        ¿Quiere repasar antes de jugar? Visite la{" "}
        <Link href="/liga-tica#historia" className="text-rojo underline">historia de la Liga Tica</Link>.
      </p>
    </div>
  );
}
