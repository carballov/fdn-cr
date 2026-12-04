import { getPosts, type Post } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Palabras clave a partir de las etiquetas (solo si la nota tiene).
const keywords = (p: Post) => {
  const names = (p.tags ?? []).map((t) => t.name).filter(Boolean);
  return names.length ? `\n<news:keywords>${esc(names.join(", "))}</news:keywords>` : "";
};

// Imagen de portada para Google Discover (solo URLs https).
const image = (p: Post) =>
  p.cover_url && p.cover_url.startsWith("https://")
    ? `\n<image:image><image:loc>${esc(p.cover_url)}</image:loc></image:image>`
    : "";

// 18. Mapa para Google News: solo notas de los últimos 2 días, como pide Google.
export async function GET() {
  const posts = await getPosts({ limit: 100, withReading: false, withTags: true });
  const cutoff = Date.now() - 2 * 864e5;
  const recent = posts.filter((p) => p.published_at && new Date(p.published_at).getTime() >= cutoff);
  const urls = recent
    .map(
      (p) => `<url>
<loc>${site.url}/articulos/${p.slug}</loc>
<news:news>
<news:publication><news:name>${esc(site.name)}</news:name><news:language>es</news:language></news:publication>
<news:publication_date>${p.published_at}</news:publication_date>
<news:title>${esc(p.title)}</news:title>${keywords(p)}
</news:news>${image(p)}
</url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
