import Link from "next/link";
import { authorName, KIND_LABEL, type Comment, type LiveEntry, type Post, type Poll, type Stadium } from "@/lib/data";
import { LiveFeed } from "@/components/LiveFeed";
import { Cover, PostCard } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";
import { ShareButtons } from "@/components/ShareButtons";
import { CommentList } from "@/components/CommentList";
import { CommentForm } from "@/components/CommentForm";
import { SaveButton } from "@/components/SaveButton";
import { PollBox } from "@/components/PollBox";
import { ViewTracker } from "@/components/ViewTracker";
import { TagChips } from "@/components/TagChips";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TableOfContents } from "@/components/TableOfContents";
import { shouldShowToc, withHeadingIds } from "@/lib/toc";
import { formatDate, readingMinutes } from "@/lib/format";
import { cleanHtml, withEmbeds } from "@/lib/sanitize";
import { site } from "@/lib/site";

export function ArticleView({
  post,
  related = [],
  poll = null,
  stadium = null,
  preview = false,
  live = null,
  comments = [],
}: {
  post: Post;
  related?: Post[];
  poll?: Poll | null;
  stadium?: Pick<Stadium, "slug" | "name"> | null;
  preview?: boolean;
  live?: LiveEntry[] | null;
  comments?: Comment[];
}) {
  // Los encabezados reciben un id para que la tabla de contenido (M-7) pueda enlazarlos.
  const { html: body, headings } = withHeadingIds(withEmbeds(cleanHtml(post.body_html)));
  const hasToc = shouldShowToc(body, headings);
  const name = authorName(post);
  const authorHref = post.writer ? `/autor/${post.writer.slug}` : "/sobre#equipo";
  const url = `${site.url}/articulos/${post.slug}`;
  const updated =
    post.published_at && new Date(post.updated_at).getTime() - new Date(post.published_at).getTime() > 60 * 60 * 1000;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": post.kind === "opinion" ? "OpinionNewsArticle" : post.kind === "analisis" ? "AnalysisNewsArticle" : "NewsArticle",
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

  // Ruta de navegación (M-6): Portada → categoría → título.
  const crumbCategory = post.category
    ? { label: post.category.name, href: `/categoria/${post.category.slug}` }
    : { label: "Artículos", href: "/articulos" };
  const shortTitle = post.title.length > 50 ? `${post.title.slice(0, 50).trimEnd()}…` : post.title;
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Portada", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: crumbCategory.label, item: `${site.url}${crumbCategory.href}` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };
  return (
    <>
      <article className={`mx-auto max-w-3xl px-4 py-8 ${hasToc ? "xl:max-w-[62rem]" : ""}`}>
        {!preview && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
        )}
        {!preview && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
          />
        )}
        {!preview && <ViewTracker postId={post.id} />}
        {!preview && (
          <Breadcrumbs
            className="mb-4"
            items={[{ label: "Portada", href: "/" }, crumbCategory, { label: shortTitle }]}
          />
        )}
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                post.kind === "opinion" ? "bg-azul text-white" : post.kind === "envivo" ? "bg-rojo text-white" : "bg-ink text-white"
              }`}
            >
              {KIND_LABEL[post.kind] ?? "Noticia"}
            </span>
            {post.category && (
              <Link
                href={`/categoria/${post.category.slug}`}
                className="text-xs font-bold uppercase tracking-wider text-rojo hover:underline"
              >
                {post.category.name}
              </Link>
            )}
            {stadium && (
              <Link href={`/estadios/${stadium.slug}`} className="text-xs font-semibold text-neutral-600 hover:text-rojo">
                📍 {stadium.name}
              </Link>
            )}
          </div>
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

        <div className={hasToc ? "xl:grid xl:grid-cols-[1fr_220px] xl:gap-8" : undefined}>
          {hasToc && (
            <aside className="hidden xl:block xl:col-start-2 xl:row-start-1 mt-8">
              <TableOfContents html={body} headings={headings} />
            </aside>
          )}
          <div
            className="prose prose-neutral prose-lg max-w-none mt-8 xl:col-start-1 xl:row-start-1 prose-headings:font-display prose-headings:font-extrabold prose-headings:scroll-mt-24 prose-a:text-rojo prose-blockquote:border-rojo prose-img:rounded-lg"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>

        {(post.kind === "envivo" || (live && live.length > 0)) && (
          <LiveFeed postId={post.id} initial={live ?? []} open={!!post.live_open} />
        )}

        {post.kind === "opinion" && (
          <p className="mt-8 text-sm text-neutral-600 border-l-4 border-azul pl-3">
            Este es un artículo de opinión. Refleja la visión de su autor y no necesariamente la de {site.name}.
          </p>
        )}

        {post.correction && (
          <aside role="note" className="mt-8 rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-950">
            <p className="font-bold">
              Fe de erratas
              {post.correction_at && (
                <>
                  {" · "}
                  <time dateTime={post.correction_at}>{formatDate(post.correction_at, true)}</time>
                </>
              )}
            </p>
            <p className="mt-1 whitespace-pre-line">{post.correction}</p>
          </aside>
        )}

        {poll && <PollBox poll={poll} />}

        <TagChips tags={post.tags} className="mt-8" />

        <footer className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ShareButtons url={url} title={post.title} />
            {!preview && <SaveButton slug={post.slug} withLabel className="border border-neutral-300 px-4" />}
          </div>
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
          {!preview && (
            <div className="space-y-6 border-t border-neutral-200 pt-8">
              <CommentList comments={comments} />
              <CommentForm postId={post.id} />
            </div>
          )}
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
