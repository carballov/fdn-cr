import type { Comment } from "@/lib/data";
import { timeAgo } from "@/lib/format";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

export function CommentList({ comments }: { comments: Comment[] }) {
  return (
    <section aria-labelledby="comentarios">
      <h2 id="comentarios" className="rotulo text-xl">
        Comentarios{comments.length > 0 && <span className="text-neutral-500"> ({comments.length})</span>}
      </h2>
      {comments.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-600">Todavía no hay comentarios. Sea la primera persona en opinar.</p>
      ) : (
        <ul className="mt-4 space-y-5">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rojo font-display font-black text-white">
                {initials(c.author_name)}
              </span>
              <div className="min-w-0">
                <p className="text-sm">
                  <span className="font-semibold text-ink">{c.author_name}</span>{" "}
                  <time dateTime={c.created_at} className="text-neutral-500">· {timeAgo(c.created_at)}</time>
                </p>
                <p className="mt-1 whitespace-pre-line break-words text-neutral-800">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
