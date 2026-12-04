import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAuthorBySlug, getPosts, getVideosPage } from "@/lib/data";
import { VideoCard } from "@/components/VideoCard";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { Pendiente } from "@/components/Pendiente";
import { SocialIcon } from "@/components/SocialIcon";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/autor/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getAuthorBySlug(slug);
  if (!a) return { title: "Autor no encontrado" };
  return {
    title: `${a.name}, ${a.role.toLowerCase()}`,
    description: `${a.name}: ${a.role} de ${site.name}. Perfil y publicaciones.`,
    alternates: { canonical: `/autor/${a.slug}` },
    openGraph: { type: "profile", title: a.name, images: a.photo_url ? [a.photo_url] : undefined },
  };
}

export default async function Autor({ params }: PageProps<"/autor/[slug]">) {
  const { slug } = await params;
  const a = await getAuthorBySlug(slug);
  if (!a) notFound();
  const [posts, { videos }] = await Promise.all([
    getPosts({ authorId: a.id, limit: 100 }),
    getVideosPage({ authorId: a.id, limit: 30 }),
  ]);
  const paragraphs = a.bio.split(/\n\s*\n/).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: a.name,
      jobTitle: a.role,
      image: a.photo_url ? new URL(a.photo_url, site.url).toString() : undefined,
      worksFor: { "@type": "NewsMediaOrganization", name: site.name, url: site.url },
      sameAs: a.instagram ? [`https://www.instagram.com/${a.instagram}/`] : undefined,
      url: `${site.url}/autor/${a.slug}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center rounded-lg bg-ink text-white p-6 md:p-8 relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <Avatar src={a.photo_url} name={a.name} size={160} className="relative border-4 border-white" />
        <div className="relative">
          <p className="text-xs uppercase tracking-widest text-white/60">{site.name}</p>
          <h1 className="font-display font-black text-4xl md:text-5xl leading-tight mt-1">{a.name}</h1>
          <p className="text-rojo font-bold text-lg mt-1 [text-shadow:0_0_1px_#fff]">{a.role}</p>
          {a.instagram && (
            <a
              href={`https://www.instagram.com/${a.instagram}/`}
              target="_blank"
              rel="noopener noreferrer me"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-rojo"
            >
              <SocialIcon name="Instagram" className="w-4 h-4" /> @{a.instagram}
            </a>
          )}
        </div>
      </header>

      <div className="mt-6">
        <a href={`/portafolio/${a.slug}`} className="inline-flex items-center gap-2 rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:border-rojo">
          Ver portafolio (PDF)
        </a>
      </div>

      <section aria-labelledby="bio" className="mt-8 max-w-3xl">
        <h2 id="bio" className="rotulo text-2xl">Perfil</h2>
        {a.bio_draft && <div className="mt-3"><Pendiente>PENDIENTE: bio propuesta, falta aprobación</Pendiente></div>}
        <div className="mt-3 space-y-3 text-lg text-neutral-800">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="publicaciones" className="mt-12">
        <h2 id="publicaciones" className="rotulo text-2xl border-b-2 border-ink pb-2">
          Publicaciones {posts.length > 0 && <span className="text-neutral-400 not-italic text-lg">({posts.length})</span>}
        </h2>
        {posts.length === 0 ? (
          <p className="mt-6 text-neutral-600">Todavía no hay publicaciones firmadas por {a.name}.</p>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </section>

      {videos.length > 0 && (
        <section aria-labelledby="videos-autor" className="mt-12">
          <h2 id="videos-autor" className="rotulo text-2xl border-b-2 border-ink pb-2">Coberturas en video</h2>
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
