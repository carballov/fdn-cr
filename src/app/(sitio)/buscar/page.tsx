import type { Metadata } from "next";
import { searchPosts } from "@/lib/data";
import { PostCard } from "@/components/PostCard";
import { SearchBox } from "./SearchBox";

export const metadata: Metadata = {
  title: "Buscar",
  robots: { index: false, follow: true },
};

export default async function Buscar({ searchParams }: PageProps<"/buscar">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q ?? "").trim().slice(0, 100);
  const results = q ? await searchPosts(q) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Buscar</h1>
      <SearchBox key={q} initialQuery={q} />
      {q && (
        <p className="mt-6 text-neutral-600" role="status">
          {results.length === 0
            ? `No encontramos publicaciones para "${q}".`
            : `${results.length} resultado${results.length === 1 ? "" : "s"} para "${q}".`}
        </p>
      )}
      {results.length > 0 && (
        <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
