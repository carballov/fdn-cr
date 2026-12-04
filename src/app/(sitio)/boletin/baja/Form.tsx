"use client";
import { useActionState } from "react";
import { unsubscribe, type SubState } from "../actions";

export function UnsubscribeForm() {
  const [state, action, pending] = useActionState<SubState, FormData>(unsubscribe, {});
  if (state.ok) return <p role="status" className="font-semibold text-green-800">Listo, ya no recibirá el boletín.</p>;
  return (
    <form action={action} className="flex gap-2">
      <label htmlFor="baja-email" className="sr-only">Correo</label>
      <input id="baja-email" name="email" type="email" required autoComplete="email" className="min-w-0 flex-1 rounded-md border border-neutral-300 px-3 py-2.5 text-base" />
      <button type="submit" disabled={pending} className="rounded-md bg-ink px-4 font-semibold text-white disabled:opacity-50">Darme de baja</button>
      {state.error && <p role="alert" className="text-sm text-rojo">{state.error}</p>}
    </form>
  );
}
