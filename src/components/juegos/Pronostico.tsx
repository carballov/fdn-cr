"use client";
// 46. Pronóstico de la jornada (versión personal: se guarda en el teléfono del lector).
import type { Match } from "@/lib/matches";
import { guardar, useJSON } from "./comun";

type Pick = "L" | "E" | "V";
const CLAVE = "fdn:pronostico";

const resultado = (m: Match): Pick | null => {
  if (m.state !== "post") return null;
  const h = Number(m.home.score);
  const a = Number(m.away.score);
  if (Number.isNaN(h) || Number.isNaN(a)) return null;
  return h > a ? "L" : h < a ? "V" : "E";
};
const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-CR", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Costa_Rica" }).format(new Date(iso));

function Escudo({ src, alt }: { src: string | null; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} width={28} height={28} loading="lazy" className="h-7 w-7 object-contain shrink-0" /> : <span className="h-7 w-7 shrink-0" aria-hidden="true" />;
}

export function Pronostico({ upcoming, recent }: { upcoming: Match[]; recent: Match[] }) {
  const [picks, listo] = useJSON<Record<string, Pick>>(CLAVE, {});
  const elegir = (id: string, p: Pick) => guardar(CLAVE, JSON.stringify({ ...picks, [id]: p }));

  const jugados = recent.filter((m) => picks[m.id] && resultado(m));
  const aciertos = jugados.filter((m) => picks[m.id] === resultado(m)).length;

  return (
    <div>
      {listo && jugados.length > 0 && (
        <div className="mb-6 rounded-md bg-white/10 p-4 text-center" role="status">
          <p className="text-xs uppercase tracking-widest text-white/70">Sus puntos</p>
          <p className="font-display font-black text-4xl">{aciertos}</p>
          <p className="text-sm text-white/80">acertó {aciertos} de {jugados.length} partidos ya jugados</p>
        </div>
      )}

      <h2 className="font-display font-black text-xl">Próximos partidos</h2>
      {upcoming.length === 0 ? (
        <p className="mt-2 text-white/80">No hay partidos programados en este momento. Vuelva cuando se anuncie la próxima jornada.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {upcoming.map((m) => {
            const mio = picks[m.id];
            const opciones: [Pick, string][] = [["L", m.home.short || "Local"], ["E", "Empate"], ["V", m.away.short || "Visita"]];
            return (
              <li key={m.id} className="rounded-lg border border-white/20 p-3">
                <p className="text-xs text-white/70">{fecha(m.date)}{m.venue ? ` · ${m.venue}` : ""}</p>
                <p className="mt-1 flex items-center gap-2 font-semibold">
                  <Escudo src={m.home.logo} alt="" /> {m.home.name} <span className="text-white/60">vs</span> {m.away.name} <Escudo src={m.away.logo} alt="" />
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={`Pronóstico ${m.home.name} contra ${m.away.name}`}>
                  {opciones.map(([k, txt]) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={mio === k}
                      onClick={() => elegir(m.id, k)}
                      className="rounded-md border border-white/30 px-2 py-2 text-sm font-semibold hover:bg-white/10 aria-checked:bg-rojo aria-checked:border-rojo"
                    >
                      {txt}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {listo && jugados.length > 0 && (
        <>
          <h2 className="mt-8 font-display font-black text-xl">Sus pronósticos ya jugados</h2>
          <ul className="mt-3 space-y-2">
            {jugados.map((m) => {
              const ok = picks[m.id] === resultado(m);
              const txt = { L: m.home.name, E: "Empate", V: m.away.name }[picks[m.id]];
              return (
                <li key={m.id} className={`rounded-md border px-3 py-2 ${ok ? "border-green-600 bg-green-700/30" : "border-rojo bg-rojo/20"}`}>
                  <span className="font-semibold">{m.home.name} {m.home.score}-{m.away.score} {m.away.name}</span>
                  <span className="block text-sm text-white/80">Usted dijo: {txt} {ok ? "✓ +1" : "✗"}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <p className="mt-6 text-xs text-white/70">
        Resultados y calendario: datos públicos de ESPN, actualizados cada 15 minutos. Sus pronósticos se guardan solo en este teléfono o
        computadora. Por ahora no hay tabla de posiciones entre lectores.
      </p>
    </div>
  );
}
