import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getPosts } from "@/lib/data";
import { PostCard } from "@/components/PostCard";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Categoría no encontrada" };
  return {
    title: cat.name,
    description: `Publicaciones de FDN Costa Rica en la categoría ${cat.name}.`,
    alternates: { canonical: `/categoria/${cat.slug}` },
  };
}

export default async function Categoria({ params }: PageProps<"/categoria/[slug]">) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();
  const posts = await getPosts({ categoryId: cat.id });
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs uppercase tracking-widest text-neutral-500">Categoría</p>
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2 mt-1">{cat.name}</h1>
      {posts.length === 0 ? (
        <p className="mt-10 text-neutral-600">Todavía no hay publicaciones en esta categoría.</p>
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
