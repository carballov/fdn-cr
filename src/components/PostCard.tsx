import Image from "next/image";
import Link from "next/link";
import { authorName, KIND_LABEL, type Post } from "@/lib/data";
import { formatDate, readingMinutes } from "@/lib/format";
import { SaveButton } from "./SaveButton";

export function Cover({
  post,
  sizes,
  priority,
  className = "",
}: {
  post: Pick<Post, "cover_url" | "cover_alt" | "title">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (post.cover_url) {
    return (
      <div className={`relative overflow-hidden bg-neutral-200 ${className}`}>
        <Image
          src={post.cover_url}
          alt={post.cover_alt || ""}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }
  // Portada de respaldo con la marca cuando no hay imagen.
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-ink flex items-center justify-center ${className}`}
    >
      <div className="absolute inset-y-0 right-0 w-1/3 bg-rojo -skew-x-12 translate-x-8 opacity-90" />
      <span className="relative font-display font-black italic text-5xl text-white">
        FD<span className="text-rojo [text-shadow:0_0_1px_#fff]">N</span>
      </span>
    </div>
  );
}

export function Meta({ post }: { post: Post }) {
  // M-4: en los listados los minutos vienen calculados; si llega el texto completo, se calculan aquí.
  const minutes = post.reading_minutes ?? (post.body_html ? readingMinutes(post.body_html) : null);
  return (
    <p className="text-xs text-neutral-600 mt-2">
      Por <span className="font-semibold text-neutral-800">{authorName(post)}</span>
      {" · "}
      <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
      {minutes ? <> · {minutes} min de lectura</> : null}
    </p>
  );
}

export function CategoryTag({ post }: { post: Post }) {
  if (!post.category) return null;
  return (
    <Link
      href={`/categoria/${post.category.slug}`}
      className="relative z-10 inline-block text-[11px] font-bold uppercase tracking-wider text-rojo hover:underline"
    >
      {post.category.name}
    </Link>
  );
}

export function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <Cover
        post={post}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={`aspect-[16/9] rounded-md ${compact ? "" : ""}`}
      />
      <SaveButton slug={post.slug} className="absolute top-2 right-2 z-20 bg-white/90 shadow-sm backdrop-blur" />
      <div className="pt-3">
        <div className="flex items-center gap-2">
          {post.kind && post.kind !== "noticia" && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-ink text-white">
              {KIND_LABEL[post.kind]}
            </span>
          )}
          <CategoryTag post={post} />
        </div>
        <h3 className="font-display font-extrabold text-lg leading-snug mt-1 group-hover:text-rojo transition-colors">
          <Link href={`/articulos/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {!compact && post.excerpt && (
          <p className="text-sm text-neutral-700 mt-1 line-clamp-3">{post.excerpt}</p>
        )}
        <Meta post={post} />
      </div>
    </article>
  );
}
