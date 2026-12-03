"use client";
import { useActionState } from "react";
import { requestReset, type RecoverState } from "./actions";

export function RecoverForm() {
  const [state, action, pending] = useActionState<RecoverState, FormData>(requestReset, {});
  if (state.sent) {
    return (
      <div role="status" className="rounded-md bg-green-50 border border-green-300 p-4 text-sm text-green-900">
        <p className="font-semibold">Revise su correo.</p>
        <p className="mt-1">
          Si el correo tiene una cuenta de administración, le llegará un enlace para crear una contraseña nueva. Ábralo en este
          mismo navegador. Si no aparece en unos minutos, revise la carpeta de spam.
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="text-sm font-semibold">Correo de la cuenta</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30" />
      </div>
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full bg-rojo text-white font-semibold py-3 rounded-md hover:bg-rojo-oscuro disabled:opacity-60">
        {pending ? "Enviando…" : "Enviarme el enlace"}
      </button>
    </form>
  );
}
