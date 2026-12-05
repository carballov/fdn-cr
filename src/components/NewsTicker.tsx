"use client";
import Link from "next/link";

export type TickerItem = { slug: string; title: string };

// M-3: cinta de últimas noticias. Se detiene al pasar el mouse o al enfocar un enlace con el teclado,
// y queda fija si la persona pidió reducir el movimiento en su sistema.
export function NewsTicker({ items }: { items: TickerItem[] }) {
  if (items.length === 0) return null;
  const list = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((p) => (
        <li key={p.slug} className="whitespace-nowrap">
          <Link href={`/articulos/${p.slug}`} tabIndex={hidden ? -1 : undefined} className="hover:underline focus-visible:underline">
            {p.title}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="marquee" aria-label="Últimas noticias" className="group bg-rojo text-white text-sm font-semibold">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-1.5">
        <span className="rotulo shrink-0 text-xs">Última hora</span>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none">
            {list(false)}
            {list(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
