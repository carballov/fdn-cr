import Link from "next/link";
import type { Author } from "@/lib/data";
import { Avatar } from "./Avatar";
import { SocialIcon } from "./SocialIcon";

export function TeamCard({ a }: { a: Author }) {
  const firstParagraph = a.bio.split(/\n\s*\n/)[0];
  return (
    <article className="relative rounded-lg border border-neutral-200 p-5 hover:border-rojo transition-colors">
      <div className="flex items-center gap-4">
        <Avatar src={a.photo_url} name={a.name} size={88} />
        <div>
          <h3 className="font-display font-black text-xl leading-tight">
            <Link href={`/autor/${a.slug}`} className="after:absolute after:inset-0">
              {a.name}
            </Link>
          </h3>
          <p className="text-rojo font-semibold text-sm">{a.role}</p>
          {a.instagram && (
            <a
              href={`https://www.instagram.com/${a.instagram}/`}
              target="_blank"
              rel="noopener noreferrer me"
              className="relative z-10 mt-1 inline-flex items-center gap-1.5 text-sm text-neutral-700 hover:text-rojo"
            >
              <SocialIcon name="Instagram" className="w-4 h-4" /> @{a.instagram}
            </a>
          )}
        </div>
      </div>
      {firstParagraph && <p className="mt-4 text-[15px] text-neutral-700 line-clamp-3">{firstParagraph}</p>}
      <p className="mt-3 text-sm font-semibold text-rojo">Ver perfil y publicaciones →</p>
    </article>
  );
}
