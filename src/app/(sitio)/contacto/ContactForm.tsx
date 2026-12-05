"use client";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "./actions";
import { Turnstile } from "@/components/Turnstile";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { ok: false });

  if (state.ok) {
    return (
      <div role="status" className="rounded-lg border border-green-300 bg-green-50 p-5 text-green-900">
        <p className="font-semibold">¡Mensaje enviado!</p>
        <p className="text-sm mt-1">Gracias por escribir. Le responderemos lo antes posible.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate={false}>
      <div>
        <label htmlFor="name" className="text-sm font-semibold">Nombre</label>
        <input id="name" name="name" required maxLength={120} autoComplete="name" defaultValue={state.fields?.name} className={input} />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-semibold">Correo electrónico</label>
        <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={state.fields?.email} className={input} />
      </div>
      <div>
        <label htmlFor="subject" className="text-sm font-semibold">Asunto <span className="font-normal text-neutral-600">(opcional)</span></label>
        <input id="subject" name="subject" maxLength={200} defaultValue={state.fields?.subject} className={input} />
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-semibold">Mensaje</label>
        <textarea id="message" name="message" required minLength={5} maxLength={5000} rows={6} defaultValue={state.fields?.message} className={input} />
      </div>
      {/* Campo trampa contra spam */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">No llenar</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Turnstile resetKey={state} theme="light" />
      {state.error && (
        <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full sm:w-auto bg-ink text-white font-semibold px-6 py-3 rounded-md hover:bg-rojo disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
