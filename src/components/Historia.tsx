"use client";
import { useState } from "react";
import { momentos, titulos, trivia, type Momento, type Pregunta } from "@/lib/historia";

const eras: { key: "todas" | Momento["era"]; label: string }[] = [
  { key: "todas", label: "Todo" },
  { key: "inicios", label: "Los inicios" },
  { key: "siglo-xx", label: "Siglo XX" },
  { key: "moderna", label: "Era moderna" },
];

function Linea() {
  const [era, setEra] = useState<(typeof eras)[number]["key"]>("todas");
  const [open, setOpen] = useState<number | null>(null);
  const list = momentos.filter((m) => era === "todas" || m.era === era);
  return (
    <div>
      <div role="tablist" aria-label="Épocas" className="flex flex-wrap gap-2">
        {eras.map((e) => (
          <button
            key={e.key}
            role="tab"
            aria-selected={era === e.key}
            onClick={() => {
              setEra(e.key);
              setOpen(null);
            }}
            className="px-3 py-1.5 rounded-full text-sm font-semibold border border-neutral-300 aria-selected:bg-ink aria-selected:text-white aria-selected:border-ink"
          >
            {e.label}
          </button>
        ))}
      </div>
      <ol className="relative mt-6 border-l-4 border-ink pl-6 space-y-4">
        {list.map((m) => {
          const i = momentos.indexOf(m);
          const isOpen = open === i;
          return (
            <li key={i} className="relative">
              <span className="absolute -left-[35px] top-3 h-4 w-4 rounded-full bg-rojo ring-4 ring-white" aria-hidden="true" />
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full text-left rounded-lg border border-neutral-200 bg-white p-4 hover:border-rojo transition-colors"
              >
                <span className="font-display font-black italic text-rojo text-2xl">{m.year}</span>
                {m.club && <span className="ml-2 text-xs font-bold uppercase tracking-wider text-neutral-500">{m.club}</span>}
                <span className="block font-display font-extrabold text-lg leading-snug">{m.title}</span>
                {isOpen ? (
                  <span className="block mt-2 text-neutral-700">
                    {m.text}
                    <span className="block mt-2 text-xs text-neutral-500">
                      Fuente:{" "}
                      <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="underline" onClick={(e) => e.stopPropagation()}>
                        {m.source.name}
                      </a>
                    </span>
                  </span>
                ) : (
                  <span className="block mt-1 text-sm text-rojo font-semibold">Toque para ver la historia</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Titulos() {
  const [shown, setShown] = useState(false);
  const max = titulos.clubs[0].titles;
  return (
    <div>
      <p className="text-neutral-700">¿Quién es el más ganador? Adivine y luego toque para revelar.</p>
      <ul className="mt-4 space-y-2">
        {titulos.clubs.map((c) => (
          <li key={c.club} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-sm font-semibold">{c.club}</span>
            <span className="relative h-8 flex-1 rounded bg-neutral-100 overflow-hidden">
              <span
                className="absolute inset-y-0 left-0 rounded transition-[width] duration-700"
                style={{ width: shown ? `${(c.titles / max) * 100}%` : "0%", background: c.color }}
              />
              <span className={`relative z-10 flex h-full items-center px-2 text-sm font-black ${shown ? "text-white [text-shadow:0_1px_2px_rgba(0,0,0,.5)]" : "text-neutral-500"}`}>
                {shown ? c.titles : "?"}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setShown(!shown)} className="mt-4 bg-ink text-white font-semibold px-4 py-2.5 rounded-md hover:bg-rojo">
        {shown ? "Ocultar" : "Revelar títulos"}
      </button>
      <p className="mt-2 text-xs text-neutral-500">
        {titulos.note} Fuente:{" "}
        <a href={titulos.source.url} target="_blank" rel="noopener noreferrer" className="underline">{titulos.source.name}</a>
      </p>
    </div>
  );
}

const RONDA = 5;

function barajar<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function nuevaRonda(): Pregunta[] {
  return barajar(trivia)
    .slice(0, RONDA)
    .map((t) => {
      const orden = barajar(t.options.map((_, k) => k));
      return { ...t, options: orden.map((k) => t.options[k]), answer: orden.indexOf(t.answer) };
    });
}

const btnRojo = "bg-rojo font-semibold px-4 py-2.5 rounded-md hover:bg-red-700";

function Trivia() {
  const [ronda, setRonda] = useState<Pregunta[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const empezar = () => {
    setRonda(nuevaRonda());
    setI(0);
    setPick(null);
    setScore(0);
  };

  if (!ronda) {
    return (
      <div>
        <p className="text-white/85">
          {RONDA} preguntas al azar de un banco de {trivia.length}. Cada partida es distinta.
        </p>
        <button type="button" onClick={empezar} className={`mt-4 ${btnRojo}`}>
          Empezar
        </button>
      </div>
    );
  }

  if (i >= ronda.length) {
    return (
      <div className="text-center py-4" role="status">
        <p className="font-display font-black text-4xl">{score}/{ronda.length}</p>
        <p className="mt-2 text-white/80">
          {score === ronda.length ? "¡Es un experto de la Liga Tica!" : score >= 3 ? "¡Bien jugado!" : "A repasar la línea de tiempo."}
        </p>
        <button type="button" onClick={empezar} className={`mt-4 ${btnRojo}`}>
          Jugar otra vez
        </button>
      </div>
    );
  }

  const t = ronda[i];
  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-white/70">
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
                if (k === t.answer) setScore((s) => s + 1);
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
          <p className="mt-1 text-xs text-white/70">
            Fuente:{" "}
            <a href={t.source.url} target="_blank" rel="noopener noreferrer" className="underline">{t.source.name}</a>
          </p>
          <button type="button" onClick={() => { setI(i + 1); setPick(null); }} className="mt-3 bg-white text-ink font-semibold px-4 py-2 rounded-md">
            {i + 1 < ronda.length ? "Siguiente" : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}

// "Ordene la historia": 5 momentos con años distintos, el lector los pone en orden cronológico.
const anio = (m: Momento) => Number(m.year.slice(0, 4));

function nuevoOrden(): Momento[] {
  const porAnio = new Map<number, Momento[]>();
  for (const m of momentos) porAnio.set(anio(m), [...(porAnio.get(anio(m)) ?? []), m]);
  const uno = [...porAnio.values()].map((g) => g[Math.floor(Math.random() * g.length)]);
  const elegidos = barajar(uno).slice(0, RONDA);
  let lista = barajar(elegidos);
  // Que nunca arranque ya ordenado.
  while (lista.every((m, k) => k === 0 || anio(lista[k - 1]) < anio(m))) lista = barajar(elegidos);
  return lista;
}

function Ordenar() {
  const [lista, setLista] = useState<Momento[] | null>(null);
  const [revisado, setRevisado] = useState(false);
  const [aviso, setAviso] = useState("");

  if (!lista) {
    return (
      <div>
        <p className="text-white/85">
          Le damos {RONDA} momentos de la línea de tiempo desordenados. Póngalos del más antiguo al más reciente.
        </p>
        <button type="button" onClick={() => { setLista(nuevoOrden()); setRevisado(false); setAviso(""); }} className={`mt-4 ${btnRojo}`}>
          Empezar
        </button>
      </div>
    );
  }

  const correcto = [...lista].sort((x, y) => anio(x) - anio(y));
  const aciertos = lista.filter((m, k) => m === correcto[k]).length;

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
      <p className="text-xs uppercase tracking-widest text-white/70">Del más antiguo (arriba) al más reciente (abajo)</p>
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
        <button type="button" onClick={() => setRevisado(true)} className="mt-4 bg-white text-ink font-semibold px-4 py-2 rounded-md">
          Comprobar
        </button>
      ) : (
        <div className="mt-4" role="status">
          <p className="font-display font-black text-2xl">{aciertos}/{lista.length} en su lugar</p>
          <p className="text-white/80">
            {aciertos === lista.length ? "¡Perfecto! Domina la historia de la Liga Tica." : "Abra la línea de tiempo para repasar los años."}
          </p>
          <button type="button" onClick={() => { setLista(nuevoOrden()); setRevisado(false); setAviso(""); }} className={`mt-3 ${btnRojo}`}>
            Otra ronda
          </button>
        </div>
      )}
    </div>
  );
}

const juegos = [
  { key: "trivia", label: "Trivia" },
  { key: "ordenar", label: "Ordene la historia" },
] as const;

function Juegos() {
  const [juego, setJuego] = useState<(typeof juegos)[number]["key"]>("trivia");
  return (
    <div>
      <div role="tablist" aria-label="Juegos" className="flex flex-wrap gap-2 mb-4">
        {juegos.map((j) => (
          <button
            key={j.key}
            id={`tab-${j.key}`}
            role="tab"
            aria-selected={juego === j.key}
            aria-controls={`panel-${j.key}`}
            onClick={() => setJuego(j.key)}
            className="px-3 py-1.5 rounded-full text-sm font-semibold border border-white/40 aria-selected:bg-white aria-selected:text-ink"
          >
            {j.label}
          </button>
        ))}
      </div>
      <div id={`panel-${juego}`} role="tabpanel" aria-labelledby={`tab-${juego}`}>
        {juego === "trivia" ? <Trivia /> : <Ordenar />}
      </div>
    </div>
  );
}

export function Historia() {
  return (
    <div className="grid gap-10 lg:grid-cols-5">
      <section aria-labelledby="linea" className="lg:col-span-3">
        <h3 id="linea" className="font-display font-black text-xl mb-4">Momentos históricos</h3>
        <Linea />
      </section>
      <div className="lg:col-span-2 space-y-8">
        <section aria-labelledby="mas-ganadores" className="rounded-lg border border-neutral-200 p-5">
          <h3 id="mas-ganadores" className="font-display font-black text-xl mb-2">Los más ganadores</h3>
          <Titulos />
        </section>
        <section aria-labelledby="trivia" className="rounded-lg bg-ink text-white p-5">
          <h3 id="trivia" className="font-display font-black text-xl mb-3">Juegos FDN</h3>
          <Juegos />
        </section>
      </div>
    </div>
  );
}
