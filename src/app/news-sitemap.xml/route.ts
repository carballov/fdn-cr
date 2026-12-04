import { getPosts } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// 18. Mapa para Google News: solo notas de los últimos 2 días, como pide Google.
export async function GET() {
  const posts = await getPosts({ limit: 100, withReading: false });
  const cutoff = Date.now() - 2 * 864e5;
  const recent = posts.filter((p) => p.published_at && new Date(p.published_at).getTime() >= cutoff);
  const urls = recent
    .map(
      (p) => `<url>
<loc>${site.url}/articulos/${p.slug}</loc>
<news:news>
<news:publication><news:name>${esc(site.name)}</news:name><news:language>es</news:language></news:publication>
<news:publication_date>${p.published_at}</news:publication_date>
<news:title>${esc(p.title)}</news:title>
</news:news>
</url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
