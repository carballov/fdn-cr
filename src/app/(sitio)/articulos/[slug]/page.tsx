import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/data";
import { Cover } from "@/components/PostCard";
import { formatDate, readingMinutes } from "@/lib/format";
import { cleanHtml, htmlToText } from "@/lib/sanitize";
import { site, team } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/articulos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Publicación no encontrada" };
  const description = post.excerpt || htmlToText(post.body_html).slice(0, 160);
  return {
    title: post.title,
    description,
    authors: [{ name: post.author }],
    alternates: { canonical: `/articulos/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `/articulos/${post.slug}`,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [post.author],
      section: post.category?.name,
      images: post.cover_url ? [{ url: post.cover_url, alt: post.cover_alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: post.cover_url ? [post.cover_url] : undefined,
    },
  };
}

export default async function Articulo({ params }: PageProps<"/articulos/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const body = cleanHtml(post.body_html);
  const authorHref = `/contacto#${team.find((t) => t.name === post.author)?.slug ?? "equipo"}`;
  const updated =
    post.published_at && new Date(post.updated_at).getTime() - new Date(post.published_at).getTime() > 60 * 60 * 1000;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    image: post.cover_url ? [post.cover_url] : [`${site.url}/opengraph-image.jpg`],
    datePublished: post.published_at,
    dateModified: post.updated_at,
    articleSection: post.category?.name,
    inLanguage: "es-CR",
    mainEntityOfPage: `${site.url}/articulos/${post.slug}`,
    author: { "@type": "Person", name: post.author, url: `${site.url}${authorHref}` },
    publisher: {
      "@type": "Organization",
      name: site.name,
      logo: { "@type": "ImageObject", url: `${site.url}/img/logo-oscuro-512.jpg` },
    },
  };

  return (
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
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600 border-y border-neutral-200 py-3">
          <span>
            Por{" "}
            <Link href={authorHref} rel="author" className="font-semibold text-ink hover:text-rojo">
              {post.author}
            </Link>
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at, true)}</time>
          {updated && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Actualizado: <time dateTime={post.updated_at}>{formatDate(post.updated_at, true)}</time>
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{readingMinutes(post.body_html)} min de lectura</span>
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

      <footer className="mt-12 border-t-2 border-ink pt-6">
        <p className="text-sm text-neutral-600">
          Escrito por{" "}
          <Link href={authorHref} className="font-semibold text-ink hover:text-rojo">
            {post.author}
          </Link>{" "}
          para {site.name}.
        </p>
        <Link href="/articulos" className="inline-block mt-4 text-sm font-semibold text-rojo hover:underline">
          ← Ver más publicaciones
        </Link>
      </footer>
    </article>
  );
}
