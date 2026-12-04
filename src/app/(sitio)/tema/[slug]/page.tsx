import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts, getTagBySlug, getVideosPage } from "@/lib/data";
import { getStandings } from "@/lib/standings";
import { PostCard } from "@/components/PostCard";
import { VideoCard } from "@/components/VideoCard";

export const revalidate = 600;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/tema/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTagBySlug(slug);
  if (!t) return { title: "Tema no encontrado" };
  return {
    title: t.name,
    description: `Notas y videos de FDN Costa Rica sobre ${t.name}.`,
    alternates: { canonical: `/tema/${t.slug}` },
  };
}

// 26 y 31. Página de cada equipo, jugador o tema etiquetado.
export default async function Tema({ params }: PageProps<"/tema/[slug]">) {
  const { slug } = await params;
  const t = await getTagBySlug(slug);
  if (!t) notFound();
  const [posts, { videos }, table] = await Promise.all([
    getPosts({ tagId: t.id, limit: 30 }),
    getVideosPage({ tagId: t.id, limit: 24 }),
    t.espn_name ? getStandings() : Promise.resolve(null),
  ]);
  const row = table?.rows.find((r) => r.team === t.espn_name);
  const kindLabel = t.kind === "equipo" ? "Equipo" : t.kind === "jugador" ? "Jugador" : "Tema";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {t.kind === "equipo" && <Link href="/equipos" className="text-sm font-semibold text-rojo hover:underline">← Todos los equipos</Link>}
      <header className="mt-3 rounded-lg bg-ink text-white p-6 md:p-8 relative overflow-hidden flex items-center gap-5">
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        {row?.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.logo} alt="" width={80} height={80} className="relative w-20 h-20 object-contain bg-white rounded-full p-2" />
        )}
        <div className="relative">
          <p className="text-xs uppercase tracking-widest text-white/60">{kindLabel}</p>
          <h1 className="font-display font-black text-3xl md:text-5xl">{t.name}</h1>
          {row && (
            <p className="mt-2 text-white/85">
              {row.rank}.º en la tabla · {row.points} puntos · {row.wins}G {row.draws}E {row.losses}P
            </p>
          )}
        </div>
      </header>

      {posts.length > 0 && (
        <section aria-labelledby="t-notas" className="mt-10">
          <h2 id="t-notas" className="rotulo text-2xl border-b-2 border-ink pb-2">Notas</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}

      <section aria-labelledby="t-videos" className="mt-10">
        <h2 id="t-videos" className="rotulo text-2xl border-b-2 border-ink pb-2">Videos</h2>
        {videos.length === 0 ? (
          <p className="mt-6 text-neutral-600">Todavía no hay videos sobre {t.name}.</p>
        ) : (
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        )}
      </section>
    </div>
  );
}
