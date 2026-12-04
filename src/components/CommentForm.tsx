"use client";
import { useActionState } from "react";
import { submitComment, type CommentState } from "@/app/(sitio)/articulos/[slug]/actions";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";

export function CommentForm({ postId }: { postId: string }) {
  const [state, action, pending] = useActionState<CommentState, FormData>(submitComment, {});

  if (state.ok) {
    return (
      <p role="status" className="rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
        Gracias. Tu comentario se publicará una vez que el equipo lo revise.
      </p>
    );
  }

  return (
    <form action={action} className="relative space-y-4 rounded-lg bg-papel p-4 sm:p-5">
      <h3 className="font-display font-black text-lg">Deje su comentario</h3>
      <input type="hidden" name="post_id" value={postId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="text-sm font-semibold">Nombre</label>
          <input id="c-name" name="name" required minLength={2} maxLength={60} autoComplete="name" defaultValue={state.fields?.name} className={input} />
        </div>
        <div>
          <label htmlFor="c-email" className="text-sm font-semibold">
            Correo <span className="font-normal text-neutral-600">(no se publica)</span>
          </label>
          <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={state.fields?.email} className={input} />
        </div>
      </div>
      <div>
        <label htmlFor="c-body" className="text-sm font-semibold">Comentario</label>
        <textarea id="c-body" name="body" required minLength={10} maxLength={1000} rows={4} defaultValue={state.fields?.body} className={input} />
      </div>
      {/* Campo trampa contra spam */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="c-website">No llenar</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.error && <p role="alert" className="text-sm font-semibold text-rojo">{state.error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-neutral-600">Los comentarios se publican después de una revisión del equipo.</p>
        <button type="submit" disabled={pending} className="rounded-md bg-ink px-5 py-2.5 font-semibold text-white hover:bg-rojo disabled:opacity-60">
          {pending ? "Enviando…" : "Enviar comentario"}
        </button>
      </div>
    </form>
  );
}
