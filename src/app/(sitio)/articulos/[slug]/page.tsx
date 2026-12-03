import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { authorName, getPostBySlug, getRelated } from "@/lib/data";
import { Cover, PostCard } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";
import { ShareButtons } from "@/components/ShareButtons";
import { formatDate, readingMinutes } from "@/lib/format";
import { cleanHtml, htmlToText } from "@/lib/sanitize";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

// La imagen para redes la genera opengraph-image.tsx (título + foto + marca).
export async function generateMetadata({ params }: PageProps<"/articulos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Publicación no encontrada" };
  const description = post.excerpt || htmlToText(post.body_html).slice(0, 160);
  return {
    title: post.title,
    description,
    authors: [{ name: authorName(post) }],
    alternates: { canonical: `/articulos/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `/articulos/${post.slug}`,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [authorName(post)],
      section: post.category?.name,
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function Articulo({ params }: PageProps<"/articulos/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelated(post);
  const body = cleanHtml(post.body_html);
  const name = authorName(post);
  const authorHref = post.writer ? `/autor/${post.writer.slug}` : "/sobre#equipo";
  const url = `${site.url}/articulos/${post.slug}`;
  const updated =
    post.published_at && new Date(post.updated_at).getTime() - new Date(post.published_at).getTime() > 60 * 60 * 1000;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    image: [post.cover_url ?? `${site.url}/opengraph-image.jpg`],
    datePublished: post.published_at,
    dateModified: post.updated_at,
    articleSection: post.category?.name,
    inLanguage: "es-CR",
    mainEntityOfPage: url,
    author: { "@type": "Person", name, url: `${site.url}${authorHref}` },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: site.name,
      logo: { "@type": "ImageObject", url: `${site.url}/img/logo-oscuro-512.jpg` },
    },
  };

  return (
    <>
      <article className="mx-auto max-w-3xl px-4 py-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <header>
          {post.category && (
            <Link
              href={`/categoria/${post.category.slug}`}
              className="text-xs font-bold uppercase tracking-wider text-rojo hover:underline"
            >
              {post.category.name}
            </Link>
          )}
          <h1 className="font-display font-black text-3xl md:text-5xl leading-tight mt-2">{post.title}</h1>
          {post.excerpt && <p className="text-lg md:text-xl text-neutral-700 mt-4">{post.excerpt}</p>}
          <div className="mt-5 flex items-center gap-3 border-y border-neutral-200 py-3">
            <Avatar src={post.writer?.photo_url ?? null} name={name} size={44} />
            <div className="text-sm text-neutral-600 leading-snug">
              <p>
                Por{" "}
                <Link href={authorHref} rel="author" className="font-semibold text-ink hover:text-rojo">
                  {name}
                </Link>
                {post.writer?.role && <span className="text-neutral-500"> · {post.writer.role}</span>}
              </p>
              <p>
                <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at, true)}</time>
                {updated && (
                  <>
                    {" · "}Actualizado: <time dateTime={post.updated_at}>{formatDate(post.updated_at, true)}</time>
                  </>
                )}
                {" · "}
                {readingMinutes(post.body_html)} min de lectura
              </p>
            </div>
          </div>
        </header>

        {post.cover_url && (
          <figure className="mt-6 -mx-4 sm:mx-0">
            <Cover post={post} priority sizes="(min-width: 768px) 768px, 100vw" className="aspect-[16/9] sm:rounded-lg" />
            {(post.cover_alt || post.cover_credit) && (
              <figcaption className="text-xs text-neutral-600 mt-2 px-4 sm:px-0">
                {post.cover_alt}
                {post.cover_credit && <span className="text-neutral-500"> · Foto: {post.cover_credit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        <div
          className="prose prose-neutral prose-lg max-w-none mt-8 prose-headings:font-display prose-headings:font-extrabold prose-a:text-rojo prose-blockquote:border-rojo prose-img:rounded-lg"
          dangerouslySetInnerHTML={{ __html: body }}
        />

        <footer className="mt-10 space-y-6">
          <ShareButtons url={url} title={post.title} />
          <div className="flex items-center gap-4 rounded-lg bg-papel p-4">
            <Avatar src={post.writer?.photo_url ?? null} name={name} size={56} />
            <p className="text-sm text-neutral-700">
              Escrito por{" "}
              <Link href={authorHref} className="font-semibold text-ink hover:text-rojo">
                {name}
              </Link>{" "}
              para {site.name}.{" "}
              <Link href={authorHref} className="text-rojo font-semibold hover:underline whitespace-nowrap">
                Ver perfil →
              </Link>
            </p>
          </div>
        </footer>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="relacionadas" className="mx-auto max-w-6xl px-4 pb-4">
          <h2 id="relacionadas" className="rotulo text-2xl border-b-2 border-ink pb-2 mb-6">
            Siga leyendo
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
