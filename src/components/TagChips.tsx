import Link from "next/link";
import type { Tag } from "@/lib/data";

export function TagChips({ tags, className = "" }: { tags?: Pick<Tag, "slug" | "name" | "kind">[]; className?: string }) {
  if (!tags?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Etiquetas">
      {tags.map((t) => (
        <li key={t.slug}>
          <Link
            href={`/tema/${t.slug}`}
            className="relative z-10 inline-block rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs font-semibold text-neutral-700 hover:border-rojo hover:text-rojo"
          >
            #{t.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
