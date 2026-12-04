"use client";
// Notas guardadas para leer después (M-11). Solo en el navegador (localStorage): sin cuentas ni datos en el servidor.
import { useSyncExternalStore } from "react";

const KEY = "fdn_saved";
const EVENT = "fdn-saved-change";
const EMPTY: string[] = [];
let cacheRaw: string | null = null;
let cacheList: string[] = EMPTY;

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cacheList; // misma referencia mientras no cambie (requisito de useSyncExternalStore)
  cacheRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cacheList = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string").slice(0, 200) : EMPTY;
  } catch {
    cacheList = EMPTY;
  }
  return cacheList;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useSaved(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleSaved(slug: string) {
  const list = read();
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list].slice(0, 200);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* almacenamiento lleno o bloqueado: no se guarda */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function removeSaved(slug: string) {
  if (read().includes(slug)) toggleSaved(slug);
}
