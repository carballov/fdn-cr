import type { Metadata } from "next";
import Link from "next/link";
import { getTags } from "@/lib/data";
import { getStandings } from "@/lib/standings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Equipos",
  description: "Todo el contenido de FDN por equipo: notas, videos y posición en la tabla.",
  alternates: { canonical: "/equipos" },
};

// 26. Páginas por equipo.
export default async function Equipos() {
  const [teams, table] = await Promise.all([getTags("equipo"), getStandings()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Equipos</h1>
      <ul className="mt-8 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {teams.map((t) => {
          const row = table?.rows.find((r) => r.team === t.espn_name);
          return (
            <li key={t.id}>
              <Link href={`/tema/${t.slug}`} className="flex h-full flex-col items-center gap-2 rounded-lg border border-neutral-200 p-4 text-center hover:border-rojo">
                {row?.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row.logo} alt="" width={56} height={56} className="w-14 h-14 object-contain" />
                ) : (
                  <span className="w-14 h-14 rounded-full bg-ink text-white flex items-center justify-center font-display font-black italic" aria-hidden="true">
                    {t.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span className="font-display font-extrabold leading-tight">{t.name}</span>
                {row && <span className="text-xs text-neutral-500">{row.rank}.º · {row.points} pts</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
