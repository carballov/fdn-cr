"use client";
import { useActionState } from "react";
import { sendNewsletter, type SaveState } from "../../actions";

export function SendForm({ ready, count }: { ready: boolean; count: number }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(sendNewsletter, {});
  return (
    <form
      action={action}
      onSubmit={(e) => {
        const mode = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
        if (mode === "todos" && !window.confirm(`¿Enviar el boletín a ${count} suscriptores? No se puede deshacer.`)) e.preventDefault();
      }}
      className="rounded-lg bg-white p-4 space-y-3"
    >
      <p className="text-sm text-neutral-700">Arma un correo con las notas y videos de los últimos 7 días.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="mode" value="prueba" disabled={!ready || pending} className="px-4 py-2.5 rounded-md border border-neutral-300 text-sm font-semibold disabled:opacity-50">
          Enviarme una prueba
        </button>
        <button type="submit" name="mode" value="todos" disabled={!ready || pending || count === 0} className="px-4 py-2.5 rounded-md bg-rojo text-white text-sm font-semibold disabled:opacity-50">
          {pending ? "Enviando…" : `Enviar a ${count} suscriptores`}
        </button>
      </div>
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-green-800 font-semibold">{state.message}</p>}
    </form>
  );
}
