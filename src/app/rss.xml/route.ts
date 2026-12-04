import { authorName, getPosts } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// 18. Feed RSS con las últimas publicaciones.
export async function GET() {
  const posts = await getPosts({ limit: 30, withReading: false });
  const items = posts
    .map((p) => {
      const url = `${site.url}/articulos/${p.slug}`;
      return `<item>
<title>${esc(p.title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${new Date(p.published_at ?? p.created_at).toUTCString()}</pubDate>
<dc:creator>${esc(authorName(p))}</dc:creator>
${p.category ? `<category>${esc(p.category.name)}</category>` : ""}
<description>${esc(p.excerpt)}</description>
</item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(site.name)}</title>
<link>${site.url}</link>
<description>${esc(site.description)}</description>
<language>es-CR</language>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
