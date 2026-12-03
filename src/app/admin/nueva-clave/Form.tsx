"use client";
import { useActionState } from "react";
import { setNewPassword, type NewPasswordState } from "../recuperar/actions";

const input = "mt-1 block w-full rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";

export function NewPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<NewPasswordState, FormData>(setNewPassword, {});
  return (
    <form action={action} className="space-y-4">
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <div>
        <label htmlFor="password" className="text-sm font-semibold">Contraseña nueva</label>
        <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className={input} />
        <p className="text-xs text-neutral-500 mt-1">Mínimo 10 caracteres.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="text-sm font-semibold">Repítala</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </div>
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full bg-rojo text-white font-semibold py-3 rounded-md hover:bg-rojo-oscuro disabled:opacity-60">
        {pending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}
