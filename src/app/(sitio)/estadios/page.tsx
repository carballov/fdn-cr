import type { Metadata } from "next";
import Link from "next/link";
import { getStadiums, getVideosPage } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Estadios",
  description: "Los estadios de Costa Rica que FDN ha visitado, con todo el contenido grabado en cada uno.",
  alternates: { canonical: "/estadios" },
};

export default async function Estadios() {
  const stadiums = await getStadiums();
  const counts = await Promise.all(stadiums.map((s) => getVideosPage({ stadiumId: s.id, limit: 1 }).then((r) => r.total)));
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Estadios</h1>
      <p className="mt-4 text-neutral-700 max-w-2xl">
        Recorremos los estadios del país. Entre a cada uno para ver lo que grabamos ahí.
      </p>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stadiums.map((s, i) => (
          <li key={s.id}>
            <Link
              href={`/estadios/${s.slug}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-lg bg-ink text-white p-5 min-h-56 hover:-translate-y-0.5 transition-transform"
            >
              {s.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.photo_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-50" />
              ) : (
                <div className="absolute -right-10 inset-y-0 w-24 bg-rojo -skew-x-12" aria-hidden="true" />
              )}
              <span className="relative font-display font-black italic text-5xl text-white/20">{String(i + 1).padStart(2, "0")}</span>
              <span className="relative mt-auto">
                <span className="block font-display font-black text-xl leading-tight">{s.name}</span>
                <span className="block text-sm text-white/75 mt-1">{s.city}</span>
                <span className="block text-xs font-bold uppercase tracking-wider text-rojo mt-3 [text-shadow:0_0_1px_#fff]">
                  {counts[i]} video{counts[i] === 1 ? "" : "s"} →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
