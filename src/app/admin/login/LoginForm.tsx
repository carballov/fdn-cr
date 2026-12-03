"use client";
import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="text-sm font-semibold">Correo</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-rojo text-white font-semibold py-3 rounded-md hover:bg-rojo-oscuro disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
