"use client";
import { useActionState, useEffect, useRef, useTransition } from "react";
import { addLiveEntry, deleteLiveEntry, setLiveOpen, type SaveState } from "../../../actions";

export function LiveComposer({ postId }: { postId: string }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(addLiveEntry, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) {
      const min = ref.current?.querySelector<HTMLInputElement>("#minute")?.value;
      ref.current?.reset();
      const m = ref.current?.querySelector<HTMLInputElement>("#minute");
      if (m && min) m.value = min;
    }
  }, [state.ok, state.at]);
  return (
    <form ref={ref} action={action} className="rounded-lg bg-white p-4 space-y-3 sticky top-14 z-10 shadow-sm">
      <input type="hidden" name="post_id" value={postId} />
      <div className="flex gap-2">
        <div className="w-20">
          <label htmlFor="minute" className="text-xs font-semibold">Minuto</label>
          <input id="minute" name="minute" inputMode="numeric" maxLength={10} placeholder="45+2" className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-2.5 text-base" />
        </div>
        <div className="flex-1">
          <label htmlFor="text" className="text-xs font-semibold">Qué pasó</label>
          <textarea id="text" name="text" required rows={2} maxLength={1000} className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-base" placeholder="¡Gol de Saprissa!…" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="highlight" className="w-5 h-5 accent-rojo" /> Destacar (gol, expulsión…)
        </label>
        <button type="submit" disabled={pending} className="px-5 py-2.5 rounded-md bg-rojo text-white font-semibold disabled:opacity-50">
          {pending ? "…" : "Publicar"}
        </button>
      </div>
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
    </form>
  );
}

export function LiveEntryActions({ id, postId }: { id: string; postId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm("¿Borrar esta actualización?")) start(() => deleteLiveEntry(id, postId));
      }}
      className="mt-2 text-xs font-semibold text-rojo underline"
    >
      Borrar
    </button>
  );
}

export function LiveToggle({ postId, open }: { postId: string; open: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => setLiveOpen(postId, !open))}
      className={`w-full rounded-md px-4 py-3 font-semibold ${open ? "bg-ink text-white" : "bg-green-600 text-white"}`}
    >
      {pending ? "…" : open ? "Cerrar la cobertura en vivo" : "Abrir la cobertura en vivo"}
    </button>
  );
}
