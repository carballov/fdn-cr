import { getPendingComments } from "@/lib/data";
import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { CommentActions } from "./CommentActions";

export default async function Comentarios() {
  const comments = await getPendingComments(await requireAdminPage());
  return (
    <div>
      <h1 className="font-display font-black text-2xl mb-1">Comentarios por revisar</h1>
      <p className="mb-4 text-sm text-neutral-600">
        Nada se publica sin su aprobación. «Rechazar» borra el comentario. El correo solo lo ve usted, para detectar spam.
      </p>
      {comments.length === 0 ? (
        <p className="rounded-lg bg-white p-8 text-center text-neutral-600">No hay comentarios pendientes.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg border-l-4 border-rojo bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {c.author_name} <span className="text-sm font-normal text-neutral-500 break-all">({c.author_email})</span>
                </p>
                <time className="text-xs text-neutral-500" dateTime={c.created_at}>{formatDate(c.created_at, true)}</time>
              </div>
              {c.post && (
                <p className="mt-1 text-sm text-neutral-600">
                  En:{" "}
                  <a href={`/articulos/${c.post.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-rojo hover:underline">
                    {c.post.title}
                  </a>
                </p>
              )}
              <p className="mt-2 whitespace-pre-line break-words text-sm text-neutral-800">{c.body}</p>
              <CommentActions id={c.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
