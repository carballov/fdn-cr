import type { Metadata } from "next";
import { searchPosts } from "@/lib/data";
import { PostCard } from "@/components/PostCard";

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
      <form action="/buscar" role="search" className="mt-6 flex gap-2 max-w-2xl">
        <label htmlFor="q" className="sr-only">Buscar publicaciones</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          autoFocus={!q}
          maxLength={100}
          placeholder="Equipo, jugador, tema…"
          className="flex-1 rounded-md border border-neutral-300 px-4 py-3 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30"
        />
        <button type="submit" className="bg-ink text-white font-semibold px-5 rounded-md hover:bg-rojo">Buscar</button>
      </form>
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
