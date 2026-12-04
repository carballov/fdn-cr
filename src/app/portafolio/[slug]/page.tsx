import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthorBySlug, getPosts, getVideosPage, KIND_LABEL } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { platformLabel } from "@/lib/embed";
import { site } from "@/lib/site";
import { Avatar } from "@/components/Avatar";
import { PrintButton } from "@/components/PrintButton";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/portafolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getAuthorBySlug(slug);
  return {
    title: a ? `Portafolio de ${a.name}` : "Portafolio",
    robots: { index: false, follow: true },
  };
}

// 14. Portafolio listo para entregar a una entidad acreditadora (se guarda como PDF desde el navegador).
export default async function Portafolio({ params }: PageProps<"/portafolio/[slug]">) {
  const { slug } = await params;
  const a = await getAuthorBySlug(slug);
  if (!a) notFound();
  const [posts, { videos }, { total: mediaVideos }] = await Promise.all([
    getPosts({ authorId: a.id, limit: 500, withReading: false }),
    getVideosPage({ authorId: a.id, limit: 200 }),
    getVideosPage({ limit: 1 }),
  ]);
  const today = new Date().toISOString();

  return (
    <main className="mx-auto max-w-3xl px-6 py-8 print:p-0 print:max-w-none bg-white text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 print:hidden">
        <Link href={`/autor/${a.slug}`} className="text-sm font-semibold text-rojo">← Volver al perfil</Link>
        <PrintButton />
      </div>

      <header className="flex items-center gap-5 border-b-4 border-rojo pb-5">
        <Avatar src={a.photo_url} name={a.name} size={96} />
        <div className="flex-1">
          <p className="text-xs uppercase tracking-widest text-neutral-500">Portafolio periodístico</p>
          <h1 className="font-display font-black text-3xl leading-tight">{a.name}</h1>
          <p className="font-semibold text-rojo">{a.role} · {site.name}</p>
        </div>
        <Image src="/img/logo-oscuro.webp" alt="FDN Costa Rica" width={64} height={64} className="rounded-full" />
      </header>

      <section className="mt-6">
        <h2 className="font-display font-black text-lg uppercase">Perfil</h2>
        {a.bio.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="mt-2 text-[15px]">{p}</p>
        ))}
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-neutral-500">Medio</dt>
          <dd>{site.name} ({site.url.replace(/^https?:\/\//, "")})</dd>
          <dt className="text-neutral-500">Perfil en línea</dt>
          <dd>{site.url.replace(/^https?:\/\//, "")}/autor/{a.slug}</dd>
          <dt className="text-neutral-500">Contacto del medio</dt>
          <dd>{site.email} · {site.phone}</dd>
          {a.instagram && (
            <>
              <dt className="text-neutral-500">Instagram</dt>
              <dd>@{a.instagram}</dd>
            </>
          )}
        </dl>
      </section>

      <section className="mt-6 grid grid-cols-3 gap-3 text-center">
        <div className="rounded border border-neutral-200 p-3">
          <p className="font-display font-black text-3xl">{posts.length}</p>
          <p className="text-xs text-neutral-600">publicaciones firmadas</p>
        </div>
        <div className="rounded border border-neutral-200 p-3">
          <p className="font-display font-black text-3xl">{videos.length}</p>
          <p className="text-xs text-neutral-600">videos donde participa</p>
        </div>
        <div className="rounded border border-neutral-200 p-3">
          <p className="font-display font-black text-3xl">{mediaVideos}</p>
          <p className="text-xs text-neutral-600">videos publicados por {site.shortName}</p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display font-black text-lg uppercase">Publicaciones</h2>
        {posts.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-600">Todavía no hay publicaciones firmadas.</p>
        ) : (
          <ol className="mt-3 space-y-3">
            {posts.map((p) => (
              <li key={p.id} className="break-inside-avoid border-l-2 border-neutral-300 pl-3">
                <p className="font-semibold">{p.title}</p>
                <p className="text-xs text-neutral-600">
                  {formatDate(p.published_at)} · {KIND_LABEL[p.kind]}
                  {p.category ? ` · ${p.category.name}` : ""}
                </p>
                <p className="text-xs text-neutral-500 break-all">{site.url}/articulos/{p.slug}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      {videos.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display font-black text-lg uppercase">Coberturas en video</h2>
          <ol className="mt-3 space-y-3">
            {videos.map((v) => (
              <li key={v.id} className="break-inside-avoid border-l-2 border-neutral-300 pl-3">
                <p className="font-semibold">{v.title}</p>
                <p className="text-xs text-neutral-600">{formatDate(v.published_at)} · {platformLabel[v.platform]}</p>
                <p className="text-xs text-neutral-500 break-all">{v.url}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer className="mt-10 border-t border-neutral-200 pt-3 text-xs text-neutral-500">
        Generado el {formatDate(today)} desde {site.url.replace(/^https?:\/\//, "")}. Los datos se actualizan automáticamente con cada publicación.
      </footer>
    </main>
  );
}
