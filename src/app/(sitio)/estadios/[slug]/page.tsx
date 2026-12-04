import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts, getStadiumBySlug, getVideosPage } from "@/lib/data";
import { VideoCard } from "@/components/VideoCard";
import { PostCard } from "@/components/PostCard";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/estadios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getStadiumBySlug(slug);
  if (!s) return { title: "Estadio no encontrado" };
  return {
    title: s.name,
    description: `Contenido de FDN grabado en el ${s.name}, ${s.city}.`,
    alternates: { canonical: `/estadios/${s.slug}` },
  };
}

export default async function Estadio({ params }: PageProps<"/estadios/[slug]">) {
  const { slug } = await params;
  const s = await getStadiumBySlug(slug);
  if (!s) notFound();
  const [{ videos }, posts] = await Promise.all([
    getVideosPage({ stadiumId: s.id, limit: 60 }),
    getPosts({ stadiumId: s.id, limit: 30 }),
  ]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/estadios" className="text-sm font-semibold text-rojo hover:underline">← Todos los estadios</Link>
      <header className="mt-4 rounded-lg bg-ink text-white p-6 md:p-8 relative overflow-hidden">
        {s.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.photo_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
        )}
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs uppercase tracking-widest text-white/60">{s.city}</p>
          <h1 className="font-display font-black text-3xl md:text-5xl mt-1">{s.name}</h1>
          {s.club && <p className="text-white/80 mt-1">{s.club}</p>}
          {s.description && <p className="mt-4 max-w-2xl text-white/90">{s.description}</p>}
        </div>
      </header>

      <section aria-labelledby="videos-estadio" className="mt-10">
        <h2 id="videos-estadio" className="rotulo text-2xl border-b-2 border-ink pb-2">Grabado aquí</h2>
        {videos.length === 0 && posts.length === 0 ? (
          <p className="mt-6 text-neutral-600">Pronto encontrará aquí el contenido de FDN grabado en este estadio.</p>
        ) : (
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="notas-estadio" className="mt-12">
          <h2 id="notas-estadio" className="rotulo text-2xl border-b-2 border-ink pb-2">Publicaciones</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
