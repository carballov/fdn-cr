"use client";
import { useState } from "react";
import { trivia, type Nivel, type Pregunta } from "@/lib/historia";
import { barajar, btnBlanco, btnRojo, Fuente, Insignia, NIVEL_MAX } from "./comun";

// ——— Trivia por niveles ———
const POR_NIVEL = 5;
const PARA_PASAR = 3; // aciertos mínimos para subir de nivel

function rondaTrivia(nivel: Nivel): Pregunta[] {
  return barajar(trivia.filter((t) => t.nivel === nivel))
    .slice(0, POR_NIVEL)
    .map((t) => {
      const orden = barajar(t.options.map((_, k) => k));
      return { ...t, options: orden.map((k) => t.options[k]), answer: orden.indexOf(t.answer) };
    });
}

export function Trivia() {
  const [nivel, setNivel] = useState<Nivel>(1);
  const [ronda, setRonda] = useState<Pregunta[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  const jugar = (n: Nivel, acumulado = total) => {
    setNivel(n);
    setRonda(rondaTrivia(n));
    setI(0);
    setPick(null);
    setScore(0);
    setTotal(acumulado);
  };

  if (!ronda) {
    return (
      <div>
        <p className="text-white/85">
          Tres niveles: fácil, intermedio y difícil. Acierte {PARA_PASAR} de {POR_NIVEL} para subir. Banco de {trivia.length} preguntas: cada
          partida es distinta.
        </p>
        <button type="button" onClick={() => jugar(1, 0)} className={`mt-4 ${btnRojo}`}>
          Empezar
        </button>
      </div>
    );
  }

  if (i >= ronda.length) {
    const paso = score >= PARA_PASAR;
    const ultimo = nivel === NIVEL_MAX;
    const acumulado = total + score;
    return (
      <div className="text-center py-4" role="status">
        <Insignia nivel={nivel} />
        <p className="mt-2 font-display font-black text-4xl">{score}/{ronda.length}</p>
        {paso && ultimo ? (
          <>
            <p className="mt-2 text-white/90">¡Superó los tres niveles! Es un experto de la Liga Tica.</p>
            <p className="text-white/70 text-sm">Total: {acumulado} de {POR_NIVEL * 3} aciertos.</p>
            <button type="button" onClick={() => jugar(1, 0)} className={`mt-4 ${btnRojo}`}>Jugar de nuevo</button>
          </>
        ) : paso ? (
          <>
            <p className="mt-2 text-white/90">¡Nivel superado! Lo que sigue es más difícil.</p>
            <button type="button" onClick={() => jugar((nivel + 1) as Nivel, acumulado)} className={`mt-4 ${btnRojo}`}>
              Subir al nivel {nivel + 1}
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-white/90">Necesita {PARA_PASAR} aciertos para subir. Las preguntas cambian en cada intento.</p>
            <button type="button" onClick={() => jugar(nivel)} className={`mt-4 ${btnRojo}`}>Reintentar el nivel {nivel}</button>
          </>
        )}
      </div>
    );
  }

  const t = ronda[i];
  return (
    <div>
      <Insignia nivel={nivel} />
      <p className="mt-1 text-xs uppercase tracking-widest text-white/70">
        Pregunta {i + 1} de {ronda.length} · Aciertos: {score}
      </p>
      <p className="font-display font-extrabold text-xl mt-1">{t.q}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {t.options.map((o, k) => {
          const state = pick === null ? "hover:bg-white/10" : k === t.answer ? "bg-green-700 border-green-700" : k === pick ? "bg-rojo border-rojo" : "opacity-60";
          return (
            <button
              key={o}
              type="button"
              disabled={pick !== null}
              onClick={() => {
                setPick(k);
                if (k === t.answer) setScore((x) => x + 1);
              }}
              className={`rounded-md border border-white/30 px-4 py-3 text-left font-semibold ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="mt-4" role="status">
          <p className="text-white/90">{pick === t.answer ? "¡Correcto! " : "No era esa. "}{t.why}</p>
          <Fuente source={t.source} />
          <button type="button" onClick={() => { setI(i + 1); setPick(null); }} className={`mt-3 ${btnBlanco}`}>
            {i + 1 < ronda.length ? "Siguiente" : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}

