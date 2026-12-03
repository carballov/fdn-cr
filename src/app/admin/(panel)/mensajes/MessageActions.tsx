"use client";
import { useTransition } from "react";
import { deleteMessage, setMessageRead } from "../../actions";

export function MessageActions({ id, read }: { id: string; read: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-3 flex gap-4 text-sm font-semibold">
      <button type="button" disabled={pending} onClick={() => start(() => setMessageRead(id, !read))} className="text-neutral-700 underline disabled:opacity-50">
        {read ? "Marcar como no leído" : "Marcar como leído"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm("¿Eliminar este mensaje? No se puede deshacer.")) start(() => deleteMessage(id));
        }}
        className="text-rojo underline disabled:opacity-50"
      >
        Eliminar
      </button>
    </div>
  );
}
