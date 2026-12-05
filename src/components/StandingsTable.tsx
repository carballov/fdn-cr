import { getStandings } from "@/lib/standings";
import { formatDate } from "@/lib/format";
import { getRachas } from "@/lib/matches";
import { Racha } from "@/components/partido/Racha";

export async function StandingsTable({ compact = false, destacar = [] }: { compact?: boolean; destacar?: string[] }) {
  const [t, rachas] = await Promise.all([getStandings(), getRachas()]);
  if (!t) {
    return <p className="text-neutral-600">La tabla no está disponible en este momento. Intente más tarde.</p>;
  }
  return (
    <div>
      <p className="text-sm text-neutral-600">
        {t.group} · {t.season.replace("Primera División de Costa Rica", "").trim()}
      </p>
      <div className="relative mt-3 overflow-x-auto rounded-lg border border-neutral-200" tabIndex={0} role="region" aria-label="Tabla de posiciones (se puede deslizar de lado)">
        <table className="w-full text-sm">
          <caption className="sr-only">Tabla de posiciones de la Primera División de Costa Rica</caption>
          <thead className="bg-ink text-white">
            <tr>
              <th scope="col" className="px-2 py-2 text-left w-8">#</th>
              <th scope="col" className="px-2 py-2 text-left">Equipo</th>
              <th scope="col" className="px-2 py-2 text-center" title="Partidos jugados">PJ</th>
              {!compact && (
                <>
                  <th scope="col" className="px-2 py-2 text-center" title="Ganados">G</th>
                  <th scope="col" className="px-2 py-2 text-center" title="Empatados">E</th>
                  <th scope="col" className="px-2 py-2 text-center" title="Perdidos">P</th>
                  <th scope="col" className="px-2 py-2 text-center hidden sm:table-cell" title="Goles a favor">GF</th>
                  <th scope="col" className="px-2 py-2 text-center hidden sm:table-cell" title="Goles en contra">GC</th>
                </>
              )}
              <th scope="col" className="px-2 py-2 text-center" title="Diferencia de goles">DG</th>
              <th scope="col" className="px-2 py-2 text-center" title="Puntos">Pts</th>
              <th scope="col" className={`px-2 py-2 text-left ${compact ? "hidden sm:table-cell" : ""}`}>Últimos 5</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr
                key={r.team}
                className={`border-t border-neutral-100 ${destacar.includes(r.team) ? "bg-yellow-50 font-bold" : r.rank <= 4 ? "bg-green-50/60" : ""}`}
                aria-current={destacar.includes(r.team) ? "true" : undefined}
              >
                <td className="px-2 py-2 font-bold">{r.rank}</td>
                <th scope="row" className="px-2 py-2 text-left font-semibold">
                  <span className="flex items-center gap-2">
                    {r.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.logo} alt="" width={20} height={20} loading="lazy" className="w-5 h-5 object-contain" />
                    )}
                    {r.team}
                  </span>
                </th>
                <td className="px-2 py-2 text-center">{r.played}</td>
                {!compact && (
                  <>
                    <td className="px-2 py-2 text-center">{r.wins}</td>
                    <td className="px-2 py-2 text-center">{r.draws}</td>
                    <td className="px-2 py-2 text-center">{r.losses}</td>
                    <td className="px-2 py-2 text-center hidden sm:table-cell">{r.gf}</td>
                    <td className="px-2 py-2 text-center hidden sm:table-cell">{r.ga}</td>
                  </>
                )}
                <td className="px-2 py-2 text-center">{r.diff}</td>
                <td className="px-2 py-2 text-center font-black">{r.points}</td>
                <td className={`px-2 py-2 ${compact ? "hidden sm:table-cell" : ""}`}>
                  <Racha r={rachas.get(r.team) ?? []} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        Verde: puestos de clasificación.{destacar.length ? " Amarillo: equipos de este partido." : ""} Últimos 5: G ganó, E empató, P perdió, del más antiguo al más reciente. Datos: ESPN, se actualizan cada hora (consultado el {formatDate(t.updated, true)}).
      </p>
    </div>
  );
}
