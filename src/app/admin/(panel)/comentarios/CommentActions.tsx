"use client";
import { useTransition } from "react";
import { approveComment, rejectComment } from "../../actions";

export function CommentActions({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-3 flex gap-3 text-sm font-semibold">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => approveComment(id))}
        className="rounded bg-ink px-4 py-2 text-white hover:bg-rojo disabled:opacity-50"
      >
        Aprobar
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm("¿Rechazar y borrar este comentario? No se puede deshacer.")) start(() => rejectComment(id));
        }}
        className="rounded border border-rojo px-4 py-2 text-rojo hover:bg-rojo hover:text-white disabled:opacity-50"
      >
        Rechazar
      </button>
    </div>
  );
}
