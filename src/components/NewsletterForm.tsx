"use client";
import { useActionState, useState } from "react";
import { Turnstile } from "@/components/Turnstile";
import { subscribe, type SubState } from "@/app/(sitio)/boletin/actions";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [state, action, pending] = useActionState<SubState, FormData>(subscribe, {});
  // El verificador anti-bots se carga solo cuando la persona empieza a usar el formulario.
  const [active, setActive] = useState(false);
  if (state.ok) {
    return (
      <p role="status" className={`text-sm font-semibold ${dark ? "text-white" : "text-green-800"}`}>
        {state.pending
          ? "¡Casi listo! Le enviamos un correo: abra el enlace para confirmar la suscripción (revise también spam)."
          : "¡Listo! Le enviaremos el resumen semanal de FDN."}
      </p>
    );
  }
  return (
    <form action={action} onFocusCapture={() => setActive(true)} className="relative w-full min-w-0">
      <label htmlFor={dark ? "nl-email-f" : "nl-email"} className="sr-only">Correo electrónico</label>
      <div className="flex w-full min-w-0 gap-2">
        <input
          id={dark ? "nl-email-f" : "nl-email"}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="su@correo.com"
          className={`w-full min-w-0 flex-1 rounded-md px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-rojo/50 ${
            dark ? "bg-white/10 text-white placeholder:text-white/50 border border-white/20" : "border border-neutral-300"
          }`}
        />
        <button type="submit" disabled={pending} className="shrink-0 rounded-md bg-rojo px-4 font-semibold text-white hover:bg-rojo-oscuro disabled:opacity-60">
          {pending ? "…" : "Suscribirme"}
        </button>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {active && <Turnstile resetKey={state} theme={dark ? "dark" : "light"} />}
      {state.error && <p role="alert" className="mt-2 text-sm text-red-400 font-semibold">{state.error}</p>}
    </form>
  );
}
