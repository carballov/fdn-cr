"use client";
// 42. Reto diario: una pregunta por día (hora de Costa Rica), la misma para todos.
import { useState } from "react";
import { trivia } from "@/lib/historia";
import { site } from "@/lib/site";
import { btnRojo, Fuente, guardar, useHoy, useJSON } from "./comun";

type Estado = { racha: number; mejor: number; ultimo: string | null; jugados: Record<string, { pick: number; ok: boolean }> };
const CLAVE = "fdn:reto-diario";
const INICIAL: Estado = { racha: 0, mejor: 0, ultimo: null, jugados: {} };

// Orden fijo del banco de preguntas (el mismo para todos los lectores).
function mezclaFija<T>(arr: T[], semilla: number): T[] {
  const a = [...arr];
  let s = semilla;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const ORDEN = mezclaFija(trivia, 2026);
const diaNumero = (fecha: string) => Math.round(Date.parse(`${fecha}T12:00:00Z`) / 86_400_000);
const ayer = (fecha: string) => new Date(Date.parse(`${fecha}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
const fechaLarga = (fecha: string) =>
  new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${fecha}T12:00:00Z`));

export function RetoDiario() {
  const hoy = useHoy();
  const [estado, listo] = useJSON<Estado>(CLAVE, INICIAL);
  const [copiado, setCopiado] = useState(false);

  if (!hoy || !listo) return <p className="text-white/80">Cargando el reto de hoy…</p>;

  const n = diaNumero(hoy);
  const p = ORDEN[n % ORDEN.length];
  const jugado = estado.jugados[hoy];
  // La racha se corta si el último reto acertado no fue ayer ni hoy.
  const rachaVigente = estado.ultimo === hoy || estado.ultimo === ayer(hoy) ? estado.racha : 0;

  const responder = (k: number) => {
    if (jugado) return;
    const ok = k === p.answer;
    const racha = ok ? rachaVigente + 1 : 0;
    const nuevo: Estado = {
      racha,
      mejor: Math.max(estado.mejor, racha),
      ultimo: ok ? hoy : estado.ultimo,
      jugados: { ...estado.jugados, [hoy]: { pick: k, ok } },
    };
    guardar(CLAVE, JSON.stringify(nuevo));
  };

  const compartir = async () => {
    const texto = `Reto diario FDN · ${fechaLarga(hoy)}\n${jugado?.ok ? "🟩 ¡Acerté!" : "🟥 Hoy no fue"}\nRacha: ${estado.racha} 🔥\n${site.url}/juegos/reto-diario`;
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else {
        await navigator.clipboard.writeText(texto);
        setCopiado(true);
      }
    } catch {
      /* el lector canceló */
    }
  };

  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-white/80">
        Reto #{n - diaNumero("2026-12-01") + 1} · {fechaLarga(hoy)}
      </p>
      <p className="font-display font-extrabold text-xl mt-1">{p.q}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {p.options.map((o, k) => {
          const state = !jugado ? "hover:bg-white/10" : k === p.answer ? "bg-green-700 border-green-700" : k === jugado.pick ? "bg-rojo border-rojo" : "opacity-60";
          return (
            <button key={o} type="button" disabled={!!jugado} onClick={() => responder(k)} className={`rounded-md border border-white/30 px-4 py-3 text-left font-semibold ${state}`}>
              {o}
            </button>
          );
        })}
      </div>
      {jugado && (
        <div className="mt-4" role="status">
          <p className="text-white/90">{jugado.ok ? "¡Correcto! " : "No era esa. "}{p.why}</p>
          <Fuente source={p.source} />
          <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-md bg-white/10 p-3">
              <dt className="text-xs uppercase tracking-widest text-white/70">Racha</dt>
              <dd className="font-display font-black text-3xl">{estado.racha}</dd>
            </div>
            <div className="rounded-md bg-white/10 p-3">
              <dt className="text-xs uppercase tracking-widest text-white/70">Mejor racha</dt>
              <dd className="font-display font-black text-3xl">{estado.mejor}</dd>
            </div>
          </dl>
          <button type="button" onClick={compartir} className={`mt-4 ${btnRojo}`}>Compartir mi resultado</button>
          {copiado && <p className="mt-2 text-sm text-white/80">Copiado. Péguelo en WhatsApp o en sus redes.</p>}
          <p className="mt-3 text-sm text-white/70">Vuelva mañana por una pregunta nueva.</p>
        </div>
      )}
    </div>
  );
}
