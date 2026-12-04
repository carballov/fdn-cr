"use client";
import { useState } from "react";
import type { Post } from "@/lib/data";
import { PostCard } from "@/components/PostCard";

// M-12: lista de /articulos con botón "Cargar más" (las primeras llegan ya renderizadas desde el servidor).
export function ArticlesList({ initialPosts, initialHasMore }: { initialPosts: Post[]; initialHasMore: boolean }) {
  const [posts, setPosts] = useState(initialPosts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function loadMore() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/articulos?page=${page + 1}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { posts: Post[]; hasMore: boolean };
      setPosts((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        return [...prev, ...data.posts.filter((p) => !ids.has(p.id))];
      });
      setPage((n) => n + 1);
      setHasMore(data.hasMore);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
      <div className="mt-10 flex flex-col items-center gap-2" aria-live="polite">
        {error && <p className="text-sm text-rojo">No se pudieron cargar más publicaciones. Intente de nuevo.</p>}
        {hasMore ? (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="rounded-md bg-ink px-6 py-3 font-semibold text-white hover:bg-rojo disabled:opacity-60"
          >
            {loading ? "Cargando…" : "Cargar más"}
          </button>
        ) : (
          posts.length > 12 && <p className="text-sm text-neutral-500">No hay más publicaciones.</p>
        )}
      </div>
    </>
  );
}
