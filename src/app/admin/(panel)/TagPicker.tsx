"use client";
import { useState } from "react";

type T = { id: string; name: string; kind: string };

export function TagPicker({ tags, selected = [] }: { tags: T[]; selected?: string[] }) {
  const [sel, setSel] = useState<Set<string>>(new Set(selected));
  const groups: [string, string][] = [["equipo", "Equipos"], ["jugador", "Jugadores"], ["tema", "Temas"]];
  return (
    <fieldset className="rounded-md border border-neutral-200 p-3">
      <legend className="text-sm font-semibold px-1">Etiquetas</legend>
      {[...sel].map((id) => (
        <input key={id} type="hidden" name="tag_ids" value={id} />
      ))}
      {groups.map(([k, label]) => {
        const list = tags.filter((t) => t.kind === k);
        if (!list.length) return null;
        return (
          <div key={k} className="mt-2">
            <p className="text-xs uppercase tracking-wider text-neutral-500">{label}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {list.map((t) => {
                const on = sel.has(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const n = new Set(sel);
                      if (on) n.delete(t.id);
                      else n.add(t.id);
                      setSel(n);
                    }}
                    className="rounded-full border border-neutral-300 px-3 py-1 text-sm aria-pressed:bg-ink aria-pressed:text-white aria-pressed:border-ink"
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="text-xs text-neutral-500 mt-2">Para crear etiquetas nuevas, vaya a Equipo → Etiquetas.</p>
    </fieldset>
  );
}
