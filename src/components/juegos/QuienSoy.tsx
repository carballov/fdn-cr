"use client";
// 43. ¿Quién soy? Pistas de la más difícil a la más fácil; menos pistas, más puntos.
import { useState } from "react";
import type { Nivel } from "@/lib/historia";
import { fichas, type Ficha } from "@/lib/quiensoy";
import { barajar, btnBlanco, btnRojo, Insignia, NIVEL_MAX } from "./comun";

// Nivel 1: clubes, 3 opciones y 4 pistas. Nivel 2: estadios, 4 opciones y 4 pistas.
// Nivel 3: clubes y estadios mezclados, 6 opciones y solo 2 pistas.
const REGLAS: Record<Nivel, { tipo: Ficha["tipo"] | null; opciones: number; pistas: number }> = {
  1: { tipo: "club", opciones: 3, pistas: 4 },
  2: { tipo: "estadio", opciones: 4, pistas: 4 },
  3: { tipo: null, opciones: 6, pistas: 2 },
};
const POR_NIVEL = 3;

type Ronda = { ficha: Ficha; opciones: string[] };
function nuevaRonda(nivel: Nivel): Ronda[] {
  const r = REGLAS[nivel];
  const pool = fichas.filter((f) => !r.tipo || f.tipo === r.tipo);
  return barajar(pool)
    .slice(0, POR_NIVEL)
    .map((ficha) => {
      const otros = barajar(fichas.filter((f) => f !== ficha && (r.tipo ? f.tipo === r.tipo : true)).map((f) => f.nombre));
      return { ficha, opciones: barajar([ficha.nombre, ...otros.slice(0, r.opciones - 1)]) };
    });
}

export function QuienSoy() {
  const [nivel, setNivel] = useState<Nivel>(1);
  const [ronda, setRonda] = useState<Ronda[] | null>(null);
  const [i, setI] = useState(0);
  const [vistas, setVistas] = useState(1);
  const [pick, setPick] = useState<string | null>(null);
  const [puntos, setPuntos] = useState(0);
  const [total, setTotal] = useState(0);

  const reglas = REGLAS[nivel];
  const maxNivel = POR_NIVEL * reglas.pistas;
  const minimo = Math.ceil(maxNivel / 2);

  const jugar = (n: Nivel, acumulado = total) => {
    setNivel(n);
    setRonda(nuevaRonda(n));
    setI(0);
    setVistas(1);
    setPick(null);
    setPuntos(0);
    setTotal(acumulado);
  };

  if (!ronda) {
    return (
      <div>
        <p className="text-white/85">
          Adivine el club o el estadio. Cada pista que destape le resta un punto. Nivel 1: clubes. Nivel 2: estadios. Nivel 3: todo
          mezclado, más opciones y solo dos pistas.
        </p>
        <button type="button" onClick={() => jugar(1, 0)} className={`mt-4 ${btnRojo}`}>Empezar</button>
      </div>
    );
  }

  if (i >= ronda.length) {
    const paso = puntos >= minimo;
    const acumulado = total + puntos;
    return (
      <div className="text-center py-4" role="status">
        <Insignia nivel={nivel} />
        <p className="mt-2 font-display font-black text-4xl">{puntos} puntos</p>
        <p className="text-white/70 text-sm">de {maxNivel} posibles · necesita {minimo} para subir</p>
        {paso && nivel === NIVEL_MAX ? (
          <>
            <p className="mt-2 text-white/90">¡Superó los tres niveles! Total: {acumulado} puntos.</p>
            <button type="button" onClick={() => jugar(1, 0)} className={`mt-4 ${btnRojo}`}>Jugar de nuevo</button>
          </>
        ) : paso ? (
          <button type="button" onClick={() => jugar((nivel + 1) as Nivel, acumulado)} className={`mt-4 ${btnRojo}`}>Subir al nivel {nivel + 1}</button>
        ) : (
          <button type="button" onClick={() => jugar(nivel)} className={`mt-4 ${btnRojo}`}>Reintentar el nivel {nivel}</button>
        )}
      </div>
    );
  }

  const { ficha, opciones } = ronda[i];
  const valor = reglas.pistas - vistas + 1;
  const acerto = pick === ficha.nombre;

  return (
    <div>
      <Insignia nivel={nivel} />
      <p className="mt-1 text-xs uppercase tracking-widest text-white/70">
        {i + 1} de {ronda.length} · Puntos: {puntos} · {pick ? "" : `Esta vale ${valor}`}
      </p>
      <p className="font-display font-extrabold text-xl mt-1">¿Quién soy?</p>
      <ol className="mt-3 space-y-2">
        {ficha.pistas.slice(4 - reglas.pistas, 4 - reglas.pistas + vistas).map((p, k) => (
          <li key={p} className="rounded-md border border-white/20 bg-white/5 px-3 py-2">
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">Pista {k + 1}</span>
            <span className="block">{p}</span>
          </li>
        ))}
      </ol>
      {!pick && vistas < reglas.pistas && (
        <button type="button" onClick={() => setVistas(vistas + 1)} className="mt-3 rounded-md border border-white/40 px-3 py-2 text-sm font-semibold hover:bg-white/10">
          Ver otra pista (−1 punto)
        </button>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {opciones.map((o) => {
          const state = !pick ? "hover:bg-white/10" : o === ficha.nombre ? "bg-green-700 border-green-700" : o === pick ? "bg-rojo border-rojo" : "opacity-60";
          return (
            <button
              key={o}
              type="button"
              disabled={!!pick}
              onClick={() => {
                setPick(o);
                if (o === ficha.nombre) setPuntos((x) => x + valor);
              }}
              className={`rounded-md border border-white/30 px-4 py-3 text-left font-semibold ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {pick && (
        <div className="mt-4" role="status">
          <p className="text-white/90">{acerto ? `¡Correcto! +${valor} puntos.` : `Era ${ficha.nombre}.`}</p>
          <p className="mt-1 text-xs text-white/70">
            Fuentes:{" "}
            {ficha.fuentes.map((f, k) => (
              <span key={f.url}>
                {k > 0 && ", "}
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline">{f.name}</a>
              </span>
            ))}
          </p>
          <button type="button" onClick={() => { setI(i + 1); setVistas(1); setPick(null); }} className={`mt-3 ${btnBlanco}`}>
            {i + 1 < ronda.length ? "Siguiente" : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}
