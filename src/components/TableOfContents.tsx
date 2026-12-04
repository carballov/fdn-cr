import { shouldShowToc, withHeadingIds, type Heading } from "@/lib/toc";

/**
 * Tabla de contenido de la nota (M-7). Recibe el HTML ya sanitizado; si se pasan los
 * encabezados ya calculados (por ArticleView) no se vuelve a procesar el HTML.
 */
export function TableOfContents({ html, headings }: { html: string; headings?: Heading[] }) {
  const list = headings ?? withHeadingIds(html).headings;
  if (!shouldShowToc(html, list)) return null;
  return (
    <nav
      aria-label="Tabla de contenidos"
      className="sticky top-24 max-h-[70vh] overflow-y-auto text-sm border-l-2 border-neutral-200 pl-4 space-y-1"
    >
      <p className="rotulo text-xs text-neutral-500 mb-2">En esta nota</p>
      <ol className="space-y-1">
        {list.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : undefined}>
            <a href={`#${h.id}`} className="block py-0.5 text-neutral-600 hover:text-rojo leading-snug">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
