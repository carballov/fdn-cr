import type { MetadataRoute } from "next";
import { getCategories, getPosts } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([getPosts({ limit: 1000 }), getCategories()]);
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/articulos`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${site.url}/videos`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site.url}/contacto`, changeFrequency: "monthly", priority: 0.5 },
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
