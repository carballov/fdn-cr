import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCategoryBySlug, getPosts } from "@/lib/data";
import { StandingsTable } from "@/components/StandingsTable";
import { Matches } from "@/components/Matches";
import { Historia } from "@/components/Historia";
import { PostCard } from "@/components/PostCard";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Liga Tica: tabla, historia y noticias",
  description: "Tabla de posiciones actualizada de la Primera División de Costa Rica, momentos históricos y las notas de FDN sobre la Liga Tica.",
  alternates: { canonical: "/liga-tica" },
};

export default async function LigaTica() {
  const cat = await getCategoryBySlug("liga-tica");
  const posts = cat ? await getPosts({ categoryId: cat.id, limit: 6 }) : [];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Liga Tica</h1>
      <nav aria-label="En esta página" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
        <a href="#tabla" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Tabla</a>
        <a href="#partidos" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Partidos</a>
        <a href="#historia" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Historia</a>
        <Link href="/juegos" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Juegos</Link>
        <Link href="/estadios" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Estadios</Link>
        <Link href="/categoria/liga-tica" className="px-3 py-1.5 rounded-full border border-neutral-300 hover:border-rojo">Notas</Link>
      </nav>

      <section id="tabla" aria-labelledby="tabla-t" className="mt-8 scroll-mt-24">
        <h2 id="tabla-t" className="rotulo text-2xl mb-3">Tabla de posiciones</h2>
        <Suspense fallback={<p className="text-neutral-500">Cargando tabla…</p>}>
          <StandingsTable />
        </Suspense>
      </section>

      <section id="partidos" aria-labelledby="partidos-t" className="mt-14 scroll-mt-24">
        <h2 id="partidos-t" className="rotulo text-2xl mb-6">Resultados y calendario</h2>
        <Suspense fallback={<p className="text-neutral-500">Cargando partidos…</p>}>
          <Matches />
        </Suspense>
      </section>

      <section id="historia" aria-labelledby="historia-t" className="mt-14 scroll-mt-24">
        <h2 id="historia-t" className="rotulo text-2xl mb-6">Historia de la Liga Tica</h2>
        <Historia />
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="notas-t" className="mt-14">
          <h2 id="notas-t" className="rotulo text-2xl border-b-2 border-ink pb-2 mb-6">Últimas notas</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
