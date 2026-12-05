import Link from "next/link";
import { getLatestPoll, getMostRead, getRecentPosts, getVideos } from "@/lib/data";
import { PollBox } from "@/components/PollBox";
import { Cover, CategoryTag, Meta, PostCard } from "@/components/PostCard";
import { VideoCard } from "@/components/VideoCard";
import { site } from "@/lib/site";
import { Suspense } from "react";
import { StandingsTable } from "@/components/StandingsTable";
import { Matches } from "@/components/Matches";

export const revalidate = 300;

export default async function Portada() {
  const [posts, videos, mostRead, latestPoll] = await Promise.all([
    getRecentPosts(13),
    getVideos(3),
    getMostRead(5, 7),
    getLatestPoll(),
  ]);
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const rest = posts.filter((p) => p.id !== featured?.id).slice(0, 12);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="sr-only">{site.name}: {site.tagline}</h1>

      {featured ? (
        <section aria-labelledby="destacada">
          <h2 id="destacada" className="sr-only">Publicación destacada</h2>
          <article className="group relative grid gap-5 md:grid-cols-5 md:items-center">
            <Cover
              post={featured}
              priority
              sizes="(min-width: 768px) 60vw, 100vw"
              className="aspect-[16/9] rounded-lg md:col-span-3"
            />
            <div className="md:col-span-2">
              <CategoryTag post={featured} />
              <h3 className="font-display font-black text-3xl md:text-4xl leading-tight mt-2 group-hover:text-rojo transition-colors">
                <Link href={`/articulos/${featured.slug}`} className="after:absolute after:inset-0">
                  {featured.title}
                </Link>
              </h3>
              {featured.excerpt && <p className="text-neutral-700 mt-3 text-lg">{featured.excerpt}</p>}
              <Meta post={featured} />
            </div>
          </article>
        </section>
      ) : (
        <section className="rounded-lg bg-ink text-white p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-1/4 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
          <p className="relative rotulo text-2xl md:text-4xl">Muy pronto</p>
          <p className="relative mt-3 max-w-xl text-white/80">
            Aquí encontrará noticias, análisis y debate sobre la Liga Tica. Mientras tanto, síganos en redes sociales.
          </p>
          <Link href="/sobre" className="relative inline-block mt-6 bg-rojo hover:bg-rojo-oscuro px-5 py-3 rounded font-semibold">
            Conocer al equipo
          </Link>
        </section>
      )}

      {mostRead.length > 0 && (
        <section aria-labelledby="mas-leido" className="mt-12">
          <h2 id="mas-leido" className="rotulo text-2xl border-b-2 border-ink pb-2 mb-6">Lo más leído</h2>
          <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
            {mostRead.map((p, i) => (
              <li key={p.id} className="group relative flex gap-3">
                <span className="font-display font-black italic text-4xl leading-none text-rojo tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <CategoryTag post={p} />
                  <h3 className="font-display font-extrabold leading-snug group-hover:text-rojo transition-colors">
                    <Link href={`/articulos/${p.slug}`} className="after:absolute after:inset-0">
                      {p.title}
                    </Link>
                  </h3>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="recientes" className="mt-12">
          <div className="flex items-end justify-between border-b-2 border-ink pb-2 mb-6">
            <h2 id="recientes" className="rotulo text-2xl">Lo más reciente</h2>
            <Link href="/articulos" className="text-sm font-semibold text-rojo hover:underline">
              Ver todo
            </Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="tabla-home" className="mt-14">
        <div className="flex items-end justify-between border-b-2 border-ink pb-2 mb-4">
          <h2 id="tabla-home" className="rotulo text-2xl">Tabla Liga Tica</h2>
          <Link href="/liga-tica" className="text-sm font-semibold text-rojo hover:underline">Historia y más →</Link>
        </div>
        <Suspense fallback={<p className="text-neutral-500">Cargando tabla…</p>}>
          <StandingsTable compact />
        </Suspense>
      </section>

      <section aria-labelledby="partidos-home" className="mt-14">
        <div className="flex items-end justify-between border-b-2 border-ink pb-2 mb-4">
          <h2 id="partidos-home" className="rotulo text-2xl">Resultados y próximos partidos</h2>
          <Link href="/liga-tica" className="text-sm font-semibold text-rojo hover:underline">Calendario completo →</Link>
        </div>
        <Suspense fallback={<p className="text-neutral-500">Cargando partidos...</p>}>
          <Matches limit={4} />
        </Suspense>
      </section>

      {latestPoll && (
        <section aria-labelledby="debate-semana" className="mt-14">
          <div className="flex items-end justify-between border-b-2 border-ink pb-2 mb-6">
            <h2 id="debate-semana" className="rotulo text-2xl">Debate de la semana</h2>
            <Link href="/articulos" className="text-sm font-semibold text-rojo hover:underline">
              Más debates →
            </Link>
          </div>
          {/* PollBox trae su propio margen superior para el artículo; aquí lo anulamos. */}
          <div className="max-w-xl *:mt-0">
            <PollBox poll={latestPoll} />
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="videos-recientes" className="mt-14">
          <div className="flex items-end justify-between border-b-2 border-ink pb-2 mb-6">
            <h2 id="videos-recientes" className="rotulo text-2xl">Clips y videos</h2>
            <Link href="/videos" className="text-sm font-semibold text-rojo hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
