"use client";
import Link from "next/link";
import { useActionState } from "react";
import { confirmSubscription, unsubscribeByToken, type SubState } from "./actions";

// Un botón en vez de actuar al abrir el enlace: los antivirus de correo abren los enlaces
// automáticamente y no deben confirmar ni dar de baja a nadie por su cuenta.
export function TokenForm({ token, kind }: { token: string; kind: "confirmar" | "baja" }) {
  const [state, action, pending] = useActionState<SubState, FormData>(kind === "confirmar" ? confirmSubscription : unsubscribeByToken, {});
  if (state.ok)
    return (
      <p role="status" className="font-semibold text-green-800">
        {kind === "confirmar" ? "¡Listo! Su suscripción quedó confirmada. Recibirá el resumen semanal de FDN." : "Listo, ya no recibirá el boletín."}
      </p>
    );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <button type="submit" disabled={pending} className="rounded-md bg-rojo px-5 py-3 font-semibold text-white disabled:opacity-50">
        {pending ? "Procesando..." : kind === "confirmar" ? "Confirmar suscripción" : "Darme de baja"}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-rojo">
          {state.error} {kind === "confirmar" && <Link href="/boletin" className="underline">Ir al boletín</Link>}
        </p>
      )}
    </form>
  );
}
