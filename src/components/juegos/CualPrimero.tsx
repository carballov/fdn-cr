"use client";
// 44. ¿Cuál pasó primero? Racha: un error y se acaba. Cada acierto acerca más los años.
import { useState } from "react";
import type { Momento } from "@/lib/historia";
import { anio, barajar, btnBlanco, btnRojo, guardar, momentos, useGuardado } from "./comun";

const CLAVE = "fdn:cual-primero:record";

// Distancia entre los dos años según la racha: cada etapa los acerca más.
function brecha(racha: number): [number, number] {
  if (racha < 3) return [40, 999];
  if (racha < 6) return [15, 39];
  if (racha < 10) return [5, 14];
  return [1, 4];
}
function etapa(racha: number) {
  if (racha < 3) return "Fácil";
  if (racha < 6) return "Intermedio";
  if (racha < 10) return "Difícil";
  return "Experto";
}

function nuevoPar(racha: number, evitar: Momento[] = []): [Momento, Momento] {
  const [min, max] = brecha(racha);
  const pares: [Momento, Momento][] = [];
  for (const a of momentos)
    for (const b of momentos) {
      const d = anio(b) - anio(a);
      if (d >= min && d <= max && !(evitar.includes(a) && evitar.includes(b))) pares.push([a, b]);
    }
  const [a, b] = barajar(pares)[0];
  return Math.random() < 0.5 ? [a, b] : [b, a];
}

export function CualPrimero() {
  const raw = useGuardado(CLAVE);
  const record = Number(raw ?? 0) || 0;
  const [par, setPar] = useState<[Momento, Momento] | null>(null);
  const [racha, setRacha] = useState(0);
  const [pick, setPick] = useState<Momento | null>(null);

  if (!par) {
    return (
      <div>
        <p className="text-white/85">Dos momentos de la Liga Tica frente a frente: toque el que pasó primero. Un error y se acaba la racha.</p>
        {record > 0 && <p className="mt-2 text-sm text-white/70">Su récord: {record}</p>}
        <button type="button" onClick={() => { setRacha(0); setPick(null); setPar(nuevoPar(0)); }} className={`mt-4 ${btnRojo}`}>
          Empezar
        </button>
      </div>
    );
  }

  const primero = anio(par[0]) < anio(par[1]) ? par[0] : par[1];
  const acerto = pick === primero;

  const elegir = (m: Momento) => {
    if (pick) return;
    setPick(m);
    if (m === primero) {
      const nueva = racha + 1;
      setRacha(nueva);
      if (nueva > record) guardar(CLAVE, String(nueva));
    }
  };

  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-white/80">
        Racha: {racha} · Récord: {Math.max(record, racha)} · {etapa(racha)}
      </p>
      <p className="font-display font-extrabold text-xl mt-1">¿Cuál pasó primero?</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {par.map((m) => {
          const state = !pick ? "hover:bg-white/10" : m === primero ? "bg-green-700 border-green-700" : m === pick ? "bg-rojo border-rojo" : "opacity-70";
          return (
            <button key={m.title} type="button" disabled={!!pick} onClick={() => elegir(m)} className={`rounded-lg border border-white/30 p-4 text-left ${state}`}>
              <span className="block font-display font-extrabold text-lg leading-snug">{m.title}</span>
              {m.club && <span className="block text-xs font-bold uppercase tracking-wider text-white/70">{m.club}</span>}
              {pick && <span className="mt-2 block font-display font-black text-2xl">{m.year}</span>}
            </button>
          );
        })}
      </div>
      {pick && (
        <div className="mt-4" role="status">
          {acerto ? (
            <>
              <p className="text-white/90">¡Correcto! Siguiente par, con años más cercanos.</p>
              <button type="button" onClick={() => { setPick(null); setPar(nuevoPar(racha, par)); }} className={`mt-3 ${btnBlanco}`}>Siguiente</button>
            </>
          ) : (
            <>
              <p className="font-display font-black text-2xl">Racha final: {racha}</p>
              <p className="text-white/80">{racha >= record && racha > 0 ? "¡Nuevo récord!" : "Repase la línea de tiempo y vuelva a intentarlo."}</p>
              <button type="button" onClick={() => { setRacha(0); setPick(null); setPar(nuevoPar(0)); }} className={`mt-3 ${btnRojo}`}>Jugar otra vez</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
