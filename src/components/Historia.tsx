"use client";
import { useState } from "react";
import { momentos, titulos, trivia, type Momento } from "@/lib/historia";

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

function Trivia() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= trivia.length;
  if (done) {
    return (
      <div className="text-center py-4">
        <p className="font-display font-black text-4xl">{score}/{trivia.length}</p>
        <p className="mt-2 text-white/80">
          {score === trivia.length ? "¡Es un experto de la Liga Tica!" : score >= 2 ? "¡Bien jugado!" : "A repasar la línea de tiempo."}
        </p>
        <button type="button" onClick={() => { setI(0); setPick(null); setScore(0); }} className="mt-4 bg-rojo font-semibold px-4 py-2.5 rounded-md">
          Jugar otra vez
        </button>
      </div>
    );
  }
  const t = trivia[i];
  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-white/60">Pregunta {i + 1} de {trivia.length}</p>
      <p className="font-display font-extrabold text-xl mt-1">{t.q}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {t.options.map((o, k) => {
          const state = pick === null ? "" : k === t.answer ? "bg-green-600 border-green-600" : k === pick ? "bg-rojo border-rojo" : "opacity-60";
          return (
            <button
              key={k}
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
          <button type="button" onClick={() => { setI(i + 1); setPick(null); }} className="mt-3 bg-white text-ink font-semibold px-4 py-2 rounded-md">
            {i + 1 < trivia.length ? "Siguiente" : "Ver resultado"}
          </button>
        </div>
      )}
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
          <h3 id="trivia" className="font-display font-black text-xl mb-3">Trivia FDN</h3>
          <Trivia />
        </section>
      </div>
    </div>
  );
}
