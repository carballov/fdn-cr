"use client";
// 45. El campeón de ese año. Nivel 1: torneos recientes; nivel 2: 1970–2007; nivel 3: 1921–1969.
import { useState } from "react";
import type { Nivel } from "@/lib/historia";
import { campeonatos, CLUBES_EPOCA, FUENTES_CAMPEONES, type Campeonato } from "@/lib/campeones";
import { barajar, btnBlanco, btnRojo, Insignia, NIVEL_MAX } from "./comun";

const POR_NIVEL = 5;
const PARA_PASAR = 3;

const enNivel = (c: Campeonato, n: Nivel) => (n === 1 ? c.anio >= 2008 : n === 2 ? c.anio >= 1970 && c.anio < 2008 : c.anio < 1970);
const epoca = (n: Nivel) => (n === 1 ? CLUBES_EPOCA.reciente : n === 2 ? CLUBES_EPOCA.media : CLUBES_EPOCA.antigua);

type P = { c: Campeonato; correcta: string; opciones: string[] };
function nuevaRonda(n: Nivel): P[] {
  return barajar(campeonatos.filter((c) => enNivel(c, n)))
    .slice(0, POR_NIVEL)
    .map((c) => {
      const correcta = barajar(c.campeones)[0];
      const otros = barajar(epoca(n).filter((x) => !c.campeones.includes(x))).slice(0, 3);
      return { c, correcta, opciones: barajar([correcta, ...otros]) };
    });
}
const pregunta = (c: Campeonato) =>
  c.corto
    ? `¿Cuál de estos clubes fue campeón en la temporada ${c.label}?`
    : c.label.includes("/")
      ? `¿Quién fue campeón en la temporada ${c.label}?`
      : `¿Quién fue campeón nacional en ${c.label}?`;

export function Campeones() {
  const [nivel, setNivel] = useState<Nivel>(1);
  const [ronda, setRonda] = useState<P[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const jugar = (n: Nivel) => {
    setNivel(n);
    setRonda(nuevaRonda(n));
    setI(0);
    setPick(null);
    setScore(0);
  };

  if (!ronda) {
    return (
      <div>
        <p className="text-white/85">
          ¿Quién fue campeón? Nivel 1: torneos recientes. Nivel 2: de 1970 a 2007. Nivel 3: de 1921 a 1969. Acierte {PARA_PASAR} de {POR_NIVEL} para subir.
        </p>
        <button type="button" onClick={() => jugar(1)} className={`mt-4 ${btnRojo}`}>Empezar</button>
      </div>
    );
  }

  if (i >= ronda.length) {
    const paso = score >= PARA_PASAR;
    return (
      <div className="text-center py-4" role="status">
        <Insignia nivel={nivel} />
        <p className="mt-2 font-display font-black text-4xl">{score}/{ronda.length}</p>
        {paso && nivel === NIVEL_MAX ? (
          <>
            <p className="mt-2 text-white/90">¡Superó los tres niveles! Conoce la historia de los campeones.</p>
            <button type="button" onClick={() => jugar(1)} className={`mt-4 ${btnRojo}`}>Jugar de nuevo</button>
          </>
        ) : paso ? (
          <button type="button" onClick={() => jugar((nivel + 1) as Nivel)} className={`mt-4 ${btnRojo}`}>Subir al nivel {nivel + 1}</button>
        ) : (
          <button type="button" onClick={() => jugar(nivel)} className={`mt-4 ${btnRojo}`}>Reintentar el nivel {nivel}</button>
        )}
      </div>
    );
  }

  const p = ronda[i];
  const otro = p.c.campeones.filter((x) => x !== p.correcta);
  return (
    <div>
      <Insignia nivel={nivel} />
      <p className="mt-1 text-xs uppercase tracking-widest text-white/70">Pregunta {i + 1} de {ronda.length} · Aciertos: {score}</p>
      <p className="font-display font-extrabold text-xl mt-1">{pregunta(p.c)}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {p.opciones.map((o) => {
          const state = !pick ? "hover:bg-white/10" : o === p.correcta ? "bg-green-700 border-green-700" : o === pick ? "bg-rojo border-rojo" : "opacity-60";
          return (
            <button
              key={o}
              type="button"
              disabled={!!pick}
              onClick={() => {
                setPick(o);
                if (o === p.correcta) setScore((x) => x + 1);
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
          <p className="text-white/90">
            {pick === p.correcta ? "¡Correcto! " : "No era esa. "}
            {p.c.corto
              ? `En la temporada ${p.c.label} fueron campeones ${p.c.campeones.join(" y ")}.`
              : `El campeón fue ${p.correcta}.`}
            {p.c.corto && otro.length === 0 && " Ganó los dos torneos."}
          </p>
          <p className="mt-1 text-xs text-white/70">
            Verificado en dos fuentes:{" "}
            {FUENTES_CAMPEONES.filter((f) => f.name === "RSSSF" || f.name === (p.c.anio <= 2000 ? "ESPN" : "Soccerway")).map((f, k) => (
              <span key={f.url}>
                {k > 0 && " y "}
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline">{f.name}</a>
              </span>
            ))}
          </p>
          <button type="button" onClick={() => { setI(i + 1); setPick(null); }} className={`mt-3 ${btnBlanco}`}>
            {i + 1 < ronda.length ? "Siguiente" : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}
