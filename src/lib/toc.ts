import { slugify } from "./format";

export type Heading = { level: 2 | 3; id: string; text: string };

const HEADING_RE = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi;
const decode = (s: string) =>
  s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const stripTags = (s: string) => decode(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/**
 * Agrega un id a cada <h2>/<h3> del HTML YA sanitizado (el sanitizador elimina los id del editor)
 * y devuelve la lista de encabezados. Los id se repiten igual en cada render y no chocan entre sí.
 */
export function withHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  const out = html.replace(HEADING_RE, (whole, level: string, attrs: string, inner: string) => {
    const text = stripTags(inner);
    if (!text) return whole;
    const base = slugify(text) || "seccion";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = n === 0 ? base : `${base}-${n + 1}`;
    headings.push({ level: Number(level) as 2 | 3, id, text });
    const cleanAttrs = attrs.replace(/\s+id="[^"]*"/i, "");
    return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, headings };
}

export const wordCount = (html: string) => stripTags(html).split(/\s+/).filter(Boolean).length;

/** La tabla solo aparece en notas largas (≥ 1 200 palabras) con al menos 3 encabezados. */
export const TOC_MIN_HEADINGS = 3;
export const TOC_MIN_WORDS = 1200;
export function shouldShowToc(html: string, headings: Heading[]) {
  return headings.length >= TOC_MIN_HEADINGS && wordCount(html) >= TOC_MIN_WORDS;
}
