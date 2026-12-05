import Link from "next/link";
import { getMatches, type Match } from "@/lib/matches";

const fmt = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

function Team({ t, right = false }: { t: Match["home"]; right?: boolean }) {
  return (
    <span className={`flex items-center gap-2 min-w-0 ${right ? "flex-row-reverse text-right" : ""}`}>
      {t.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={t.logo} alt="" width={24} height={24} loading="lazy" className="w-6 h-6 object-contain shrink-0" />
      )}
      <span className="truncate font-semibold">{t.name}</span>
    </span>
  );
}

function Row({ m }: { m: Match }) {
  const played = m.state !== "pre";
  return (
    <li>
      <Link
        href={`/partidos/${m.id}`}
        className="block rounded-lg border border-neutral-200 bg-white p-3 transition-colors hover:border-rojo focus-visible:border-rojo"
        aria-label={`Ficha del partido ${m.home.name} ${played ? `${m.home.score} a ${m.away.score}` : "contra"} ${m.away.name}`}
      >
      <p className="text-xs text-neutral-500 flex justify-between gap-2">
        <span className="capitalize">{fmt.format(new Date(m.date))}</span>
        {m.state === "in" ? (
          <span className="font-bold text-rojo">● EN JUEGO · {m.status}</span>
        ) : (
          <span className="truncate">{m.venue}</span>
        )}
      </p>
      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Team t={m.home} />
        <span className="px-2 font-display font-black text-lg tabular-nums">
          {played ? `${m.home.score} - ${m.away.score}` : "vs"}
        </span>
        <Team t={m.away} right />
      </div>
      </Link>
    </li>
  );
}

export async function Matches({ limit }: { limit?: number } = {}) {
  const full = await getMatches();
  // En la portada (M-2) se muestran solo los primeros de cada lista.
  const d = full && limit ? { live: full.live.slice(0, limit), upcoming: full.upcoming.slice(0, Math.max(0, limit - full.live.length)), recent: full.recent.slice(0, limit) } : full;
  if (!d) return <p className="text-neutral-600">Los partidos no están disponibles en este momento.</p>;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <h3 className="font-display font-black text-lg mb-3">{d.live.length ? "En juego" : "Próximos partidos"}</h3>
        {d.live.length + d.upcoming.length === 0 ? (
          <p className="text-neutral-600 text-sm">No hay partidos programados en las próximas semanas.</p>
        ) : (
          <ul className="space-y-2">
            {[...d.live, ...d.upcoming].map((m) => (
              <Row key={m.id} m={m} />
            ))}
          </ul>
        )}
      </div>
      <div>
        <h3 className="font-display font-black text-lg mb-3">Últimos resultados</h3>
        <ul className="space-y-2">
          {d.recent.map((m) => (
            <Row key={m.id} m={m} />
          ))}
        </ul>
      </div>
      <p className="md:col-span-2 text-xs text-neutral-500">Datos: ESPN. Se actualizan cada 15 minutos. Horas de Costa Rica.</p>
    </div>
  );
}
