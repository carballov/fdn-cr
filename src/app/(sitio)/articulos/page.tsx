import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES_PAGE_SIZE, getCategories, getPosts } from "@/lib/data";
import { ArticlesList } from "./ArticlesList";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Publicaciones",
  description: "Todas las publicaciones de FDN Costa Rica sobre la Liga Tica y el fútbol nacional.",
  alternates: { canonical: "/articulos" },
};

export default async function Articulos() {
  const [posts, categories] = await Promise.all([getPosts({ limit: ARTICLES_PAGE_SIZE + 1 }), getCategories()]);
  const hasMore = posts.length > ARTICLES_PAGE_SIZE;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Publicaciones</h1>
      {categories.length > 0 && (
        <nav aria-label="Categorías" className="mt-4">
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/categoria/${c.slug}`}
                  className="inline-block text-sm font-semibold px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo hover:text-rojo"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {posts.length === 0 ? (
        <p className="mt-10 text-neutral-600">Todavía no hay publicaciones. Pronto habrá contenido nuevo.</p>
      ) : (
        <ArticlesList initialPosts={posts.slice(0, ARTICLES_PAGE_SIZE)} initialHasMore={hasMore} />
      )}
    </div>
  );
}
