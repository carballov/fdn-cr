"use client";
import { useSyncExternalStore } from "react";
import { momentos as todos, NIVELES, type Momento, type Nivel } from "@/lib/historia";

export const btnRojo = "bg-rojo text-white font-semibold px-4 py-2.5 rounded-md hover:bg-red-700";
export const btnBlanco = "bg-white text-ink font-semibold px-4 py-2 rounded-md";
export const NIVEL_MAX: Nivel = 3;

export function barajar<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Año de referencia de un momento: el último año que aparece (1930–1933 → 1933).
export const anio = (m: Momento) => Number(m.year.match(/\d{4}/g)!.at(-1));
export const momentos = [...todos].sort((a, b) => anio(a) - anio(b));

export function Insignia({ nivel }: { nivel: Nivel }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-white/80">
      <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3].map((k) => (
          <span key={k} className={`h-2 w-4 rounded-sm ${k <= nivel ? "bg-rojo" : "bg-white/20"}`} />
        ))}
      </span>
      Nivel {nivel} de 3 · {NIVELES[nivel]}
    </span>
  );
}

export function Fuente({ source }: { source: { name: string; url: string } }) {
  return (
    <p className="mt-1 text-xs text-white/70">
      Fuente:{" "}
      <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">{source.name}</a>
    </p>
  );
}

// Datos guardados en el teléfono del lector (sin cuentas). Si el navegador no deja guardar, el juego sigue igual.
const EVENTO = "fdn-juegos";
export function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}
export function guardar(clave: string, valor: string) {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    /* sin almacenamiento */
  }
  window.dispatchEvent(new Event(EVENTO));
}
function suscribir(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}
/** Valor guardado; `undefined` mientras se carga en el servidor. */
export function useGuardado(clave: string): string | null | undefined {
  return useSyncExternalStore(suscribir, () => leer(clave), () => undefined);
}
export function useJSON<T>(clave: string, inicial: T): [T, boolean] {
  const raw = useGuardado(clave);
  if (raw === undefined) return [inicial, false];
  try {
    return [raw ? (JSON.parse(raw) as T) : inicial, true];
  } catch {
    return [inicial, true];
  }
}

// Fecha de hoy en Costa Rica (AAAA-MM-DD). Solo en el navegador.
export function hoyCR(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(d);
}
const nadie = () => () => {};
export function useHoy(): string | null {
  return useSyncExternalStore(nadie, () => hoyCR(), () => null);
}
