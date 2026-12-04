import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { authorName, getComments, getLiveEntries, getPoll, getPostBySlug, getRelated, getStadiums } from "@/lib/data";
import { ArticleView } from "@/components/ArticleView";
import { htmlToText } from "@/lib/sanitize";

export const revalidate = 60;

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
  const [related, poll, stadiums, live, comments] = await Promise.all([
    getRelated(post),
    getPoll(post.id),
    getStadiums(),
    post.kind === "envivo" ? getLiveEntries(post.id) : Promise.resolve(null),
    getComments(post.id),
  ]);
  const stadium = stadiums.find((s) => s.id === post.stadium_id) ?? null;
  return <ArticleView post={post} related={related} poll={poll} stadium={stadium} live={live} comments={comments} />;
}
