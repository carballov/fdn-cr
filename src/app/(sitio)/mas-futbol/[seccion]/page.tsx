import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getPosts, getTagBySlug, getVideosPage } from "@/lib/data";
import { getSeccion, secciones } from "@/lib/secciones";
import { PostCard } from "@/components/PostCard";
import { VideoCard } from "@/components/VideoCard";

export const revalidate = 300;

export async function generateStaticParams() {
  return secciones.map((s) => ({ seccion: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/mas-futbol/[seccion]">): Promise<Metadata> {
  const { seccion } = await params;
  const s = getSeccion(seccion);
  if (!s) return { title: "Sección no encontrada" };
  return { title: s.name, description: s.intro, alternates: { canonical: `/mas-futbol/${s.slug}` } };
}

export default async function Seccion({ params }: PageProps<"/mas-futbol/[seccion]">) {
  const { seccion } = await params;
  const s = getSeccion(seccion);
  if (!s) notFound();
  const [cat, tag] = await Promise.all([getCategoryBySlug(s.categorySlug), getTagBySlug(s.tagSlug)]);
  const [posts, { videos }] = await Promise.all([
    cat ? getPosts({ categoryId: cat.id, limit: 30 }) : Promise.resolve([]),
    tag ? getVideosPage({ tagId: tag.id, limit: 24 }) : Promise.resolve({ videos: [], total: 0 }),
  ]);
  const empty = posts.length === 0 && videos.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Más fútbol" className="flex flex-wrap gap-2 text-sm font-semibold">
        <Link href="/mas-futbol" className="text-rojo hover:underline mr-2">← Más fútbol</Link>
        {secciones.map((x) => (
          <Link
            key={x.slug}
            href={`/mas-futbol/${x.slug}`}
            aria-current={x.slug === s.slug ? "page" : undefined}
            className="px-3 py-1 rounded-full border border-neutral-300 aria-[current=page]:bg-ink aria-[current=page]:text-white aria-[current=page]:border-ink"
          >
            {x.short}
          </Link>
        ))}
      </nav>

      <header className="mt-5 rounded-lg p-6 md:p-8 text-white relative overflow-hidden" style={{ background: s.color }}>
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <h1 className="relative font-display font-black italic text-3xl md:text-5xl">{s.name}</h1>
        <p className="relative mt-3 max-w-2xl pr-14 text-white/90 text-lg">{s.intro}</p>
      </header>

      {s.note && (
        <p role="note" className="mt-6 rounded-lg border border-neutral-200 bg-papel p-4 text-sm text-neutral-700">
          <strong>Protección de menores.</strong> {s.note}{" "}
          <Link href="/sobre#principios" className="text-rojo underline">Ver nuestros principios</Link>.
        </p>
      )}

      {empty && <p className="mt-10 text-neutral-600">Muy pronto: FDN empieza a cubrir esta sección.</p>}

      {posts.length > 0 && (
        <section aria-labelledby="s-notas" className="mt-10">
          <h2 id="s-notas" className="rotulo text-2xl border-b-2 border-ink pb-2">Notas</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="s-videos" className="mt-10">
          <h2 id="s-videos" className="rotulo text-2xl border-b-2 border-ink pb-2">Videos</h2>
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        </section>
      )}
    </div>
  );
}
