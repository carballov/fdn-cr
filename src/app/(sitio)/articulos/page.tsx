import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getPosts } from "@/lib/data";
import { PostCard } from "@/components/PostCard";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Publicaciones",
  description: "Todas las publicaciones de FDN Costa Rica sobre la Liga Tica y el fútbol nacional.",
  alternates: { canonical: "/articulos" },
};

export default async function Articulos() {
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);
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
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
