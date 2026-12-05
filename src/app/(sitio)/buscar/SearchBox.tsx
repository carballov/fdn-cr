"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

type Suggestion = { slug: string; title: string; category: string | null };

// M-13: búsqueda predictiva. Sugiere hasta 5 notas mientras se escribe (espera 300 ms entre teclas).
// Flechas para moverse, Enter para abrir, Escape para cerrar. Sin JavaScript, el formulario sigue funcionando.
export function SearchBox({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState(initialQuery);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef(false);

  useEffect(() => {
    const term = q.trim();
    if (!typed.current || term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/buscar?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { results: Suggestion[] };
        setItems(data.results);
        setActive(-1);
        setOpen(true);
      } catch {
        /* petición cancelada o sin conexión: no se muestran sugerencias */
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const show = open && q.trim().length >= 2;

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Enter" && show && active >= 0 && items[active]) {
      e.preventDefault();
      router.push(`/articulos/${items[active].slug}`);
    }
  }

  return (
    <form action="/buscar" role="search" className="mt-6 flex gap-2 max-w-2xl">
      <label htmlFor="q" className="sr-only">Buscar publicaciones</label>
      <div className="relative flex-1">
        <input
          id="q"
          name="q"
          type="search"
          value={q}
          onChange={(e) => {
            typed.current = true;
            setQ(e.target.value);
            if (e.target.value.trim().length < 2) setOpen(false);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onFocus={() => items.length && setOpen(true)}
          autoFocus={!initialQuery}
          autoComplete="off"
          maxLength={100}
          placeholder="Equipo, jugador, tema…"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
          className="w-full rounded-md border border-neutral-300 px-4 py-3 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30"
        />
        <ul
          id={listId}
          role="listbox"
          aria-label="Sugerencias"
          hidden={!show}
          className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-md border border-neutral-200 bg-white text-ink shadow-lg"
        >
          {items.length === 0 ? (
            <li role="option" aria-selected={false} aria-disabled="true" className="px-4 py-3 text-sm text-neutral-500">
              Sin sugerencias. Pulse Enter para buscar.
            </li>
          ) : (
            items.map((s, i) => (
              <li
                key={s.slug}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  router.push(`/articulos/${s.slug}`);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-4 py-2.5 ${i === active ? "bg-papel text-rojo" : ""}`}
              >
                {s.category && <span className="block text-[11px] font-bold uppercase tracking-wider text-rojo">{s.category}</span>}
                <span className="font-semibold">{s.title}</span>
              </li>
            ))
          )}
        </ul>
      </div>
      <button type="submit" className="bg-ink text-white font-semibold px-5 rounded-md hover:bg-rojo">Buscar</button>
    </form>
  );
}
