import { juegos } from "@/lib/juegos";
import { secciones } from "@/lib/secciones";
import type { MetadataRoute } from "next";
import { getAuthors, getCategories, getPosts } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories, authors] = await Promise.all([getPosts({ limit: 1000, withReading: false }), getCategories(), getAuthors()]);
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/articulos`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${site.url}/videos`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site.url}/liga-tica`, changeFrequency: "daily", priority: 0.8 },
    { url: `${site.url}/estadios`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site.url}/juegos`, changeFrequency: "weekly", priority: 0.6 },
    ...juegos.map((j) => ({ url: `${site.url}/juegos/${j.slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    { url: `${site.url}/mas-futbol`, changeFrequency: "weekly", priority: 0.6 },
    ...secciones.flatMap((s) => [
      { url: `${site.url}/mas-futbol/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.6 },
      ...(s.categorias ?? []).map((c) => ({ url: `${site.url}/mas-futbol/${s.slug}/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    ]),
    { url: `${site.url}/sobre`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/patrocinio`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/contacto`, changeFrequency: "monthly", priority: 0.5 },
    ...authors.map((a) => ({ url: `${site.url}/autor/${a.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...categories.map((c) => ({
      url: `${site.url}/categoria/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/articulos/${p.slug}`,
      lastModified: new Date(p.updated_at),
      priority: 0.7,
    })),
  ];
}
