"use client";
import { useState } from "react";
import type { Momento, Nivel } from "@/lib/historia";
import { anio, barajar, btnBlanco, btnRojo, Insignia, momentos, NIVEL_MAX } from "./comun";

// ——— «Ordene la historia» por niveles ———
// Nivel 1: 3 momentos de épocas distintas (bien separados).
// Nivel 2: 5 momentos al azar.
// Nivel 3: 7 momentos seguidos en la línea de tiempo (años muy cercanos).
const CANTIDAD: Record<Nivel, number> = { 1: 3, 2: 5, 3: 7 };

function unoPorAnio(): Momento[] {
  const porAnio = new Map<number, Momento[]>();
  for (const m of momentos) porAnio.set(anio(m), [...(porAnio.get(anio(m)) ?? []), m]);
  return [...porAnio.values()].map((g) => g[Math.floor(Math.random() * g.length)]).sort((a, b) => anio(a) - anio(b));
}

function nuevoOrden(nivel: Nivel): Momento[] {
  const base = unoPorAnio();
  let elegidos: Momento[];
  if (nivel === 1) {
    const eras = barajar(["inicios", "siglo-xx", "moderna"] as const);
    elegidos = eras.map((e) => barajar(base.filter((m) => m.era === e))[0]);
  } else if (nivel === 2) {
    elegidos = barajar(base).slice(0, CANTIDAD[2]);
  } else {
    const n = CANTIDAD[3];
    const inicio = Math.floor(Math.random() * (base.length - n + 1));
    elegidos = base.slice(inicio, inicio + n);
  }
  let lista = barajar(elegidos);
  // Que nunca arranque ya ordenado.
  while (lista.every((m, k) => k === 0 || anio(lista[k - 1]) < anio(m))) lista = barajar(elegidos);
  return lista;
}

export function Ordenar() {
  const [nivel, setNivel] = useState<Nivel>(1);
  const [lista, setLista] = useState<Momento[] | null>(null);
  const [revisado, setRevisado] = useState(false);
  const [aviso, setAviso] = useState("");

  const jugar = (n: Nivel) => {
    setNivel(n);
    setLista(nuevoOrden(n));
    setRevisado(false);
    setAviso("");
  };

  if (!lista) {
    return (
      <div>
        <p className="text-white/85">
          Ponga los momentos de la línea de tiempo del más antiguo al más reciente. Nivel 1: 3 momentos de épocas distintas. Nivel 2: 5 al azar.
          Nivel 3: 7 momentos con años muy cercanos. Para subir hay que acertar el orden completo.
        </p>
        <button type="button" onClick={() => jugar(1)} className={`mt-4 ${btnRojo}`}>
          Empezar
        </button>
      </div>
    );
  }

  const correcto = [...lista].sort((x, y) => anio(x) - anio(y));
  const aciertos = lista.filter((m, k) => m === correcto[k]).length;
  const perfecto = aciertos === lista.length;

  const mover = (k: number, d: -1 | 1) => {
    const j = k + d;
    if (j < 0 || j >= lista.length) return;
    const nueva = [...lista];
    [nueva[k], nueva[j]] = [nueva[j], nueva[k]];
    setLista(nueva);
    setAviso(`«${lista[k].title}» quedó en la posición ${j + 1}.`);
  };

  return (
    <div>
      <Insignia nivel={nivel} />
      <p className="mt-1 text-xs uppercase tracking-widest text-white/70">Del más antiguo (arriba) al más reciente (abajo)</p>
      <ol className="mt-3 space-y-2">
        {lista.map((m, k) => {
          const ok = m === correcto[k];
          return (
            <li
              key={m.title}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 ${revisado ? (ok ? "border-green-600 bg-green-700/30" : "border-rojo bg-rojo/20") : "border-white/30"}`}
            >
              <span className="font-display font-black text-lg w-5 text-white/70">{k + 1}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold leading-snug">{m.title}</span>
                {revisado && (
                  <span className="block text-sm text-white/80">
                    {m.year} {ok ? "✓" : `· va en el puesto ${correcto.indexOf(m) + 1}`}
                  </span>
                )}
              </span>
              {!revisado && (
                <span className="flex flex-col gap-1 shrink-0">
                  <button type="button" onClick={() => mover(k, -1)} disabled={k === 0} aria-label={`Subir «${m.title}»`} className="rounded border border-white/30 px-2 leading-6 disabled:opacity-30 hover:bg-white/10">▲</button>
                  <button type="button" onClick={() => mover(k, 1)} disabled={k === lista.length - 1} aria-label={`Bajar «${m.title}»`} className="rounded border border-white/30 px-2 leading-6 disabled:opacity-30 hover:bg-white/10">▼</button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="sr-only" role="status">{aviso}</p>
      {!revisado ? (
        <button type="button" onClick={() => setRevisado(true)} className={`mt-4 ${btnBlanco}`}>
          Comprobar
        </button>
      ) : (
        <div className="mt-4" role="status">
          <p className="font-display font-black text-2xl">{aciertos}/{lista.length} en su lugar</p>
          {perfecto && nivel === NIVEL_MAX ? (
            <>
              <p className="text-white/80">¡Superó los tres niveles! Domina la historia de la Liga Tica.</p>
              <button type="button" onClick={() => jugar(1)} className={`mt-3 ${btnRojo}`}>Jugar de nuevo</button>
            </>
          ) : perfecto ? (
            <>
              <p className="text-white/80">¡Orden perfecto! El siguiente nivel trae más momentos.</p>
              <button type="button" onClick={() => jugar((nivel + 1) as Nivel)} className={`mt-3 ${btnRojo}`}>Subir al nivel {nivel + 1}</button>
            </>
          ) : (
            <>
              <p className="text-white/80">Para subir hay que acertar el orden completo. Repase la línea de tiempo y vuelva a intentarlo.</p>
              <button type="button" onClick={() => jugar(nivel)} className={`mt-3 ${btnRojo}`}>Reintentar el nivel {nivel}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

