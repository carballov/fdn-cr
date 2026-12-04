"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Post } from "@/lib/data";
import { PostCard } from "@/components/PostCard";
import { useSaved } from "@/lib/saved";

export function SavedList() {
  const saved = useSaved();
  const key = saved.slice(0, 50).join(",");
  const [result, setResult] = useState<{ key: string; posts: Post[] } | null>(null);

  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetch(`/api/guardados?slugs=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d: { posts: Post[] }) => alive && setResult({ key, posts: d.posts }))
      .catch(() => alive && setResult({ key, posts: [] }));
    return () => {
      alive = false;
    };
  }, [key]);

  if (!key) {
    return (
      <p className="mt-10 text-neutral-600">
        Todavía no ha guardado nada. Toque el marcador de cualquier publicación para leerla después.{" "}
        <Link href="/articulos" className="font-semibold text-rojo hover:underline">Ver publicaciones</Link>
      </p>
    );
  }
  if (!result || result.key !== key) return <p className="mt-10 text-neutral-500" role="status">Cargando guardados…</p>;

  // Se respeta el orden en que se guardaron (lo último primero) y se ocultan las que ya no existen.
  const bySlug = new Map(result.posts.map((p) => [p.slug, p]));
  const posts = saved.map((s) => bySlug.get(s)).filter((p): p is Post => Boolean(p));
  if (posts.length === 0) return <p className="mt-10 text-neutral-600">Las publicaciones guardadas ya no están disponibles.</p>;
  return (
    <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
