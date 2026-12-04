"use client";
import { useActionState, useState, useTransition } from "react";
import { startEnroll, verifyMfa, type EnrollData, type MfaState } from "./actions";

const input = "mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2.5 text-center text-2xl tracking-[0.4em]";

function CodeForm({ factorId, label }: { factorId?: string; label: string }) {
  const [state, action, pending] = useActionState<MfaState, FormData>(verifyMfa, {});
  return (
    <form action={action} className="space-y-3">
      {factorId && <input type="hidden" name="factorId" value={factorId} />}
      <label htmlFor="code" className="text-sm font-semibold">{label}</label>
      <input id="code" name="code" inputMode="numeric" pattern="[0-9 ]*" autoComplete="one-time-code" maxLength={7} required autoFocus className={input} />
      {state.error && <p role="alert" className="text-sm text-rojo font-semibold">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-md bg-ink px-4 py-3 font-semibold text-white hover:bg-rojo disabled:opacity-60">
        {pending ? "Verificando..." : "Verificar"}
      </button>
    </form>
  );
}

export function VerifyForm() {
  return <CodeForm label="Código de 6 dígitos de su aplicación de autenticación" />;
}

export function EnrollForm({ required }: { required: boolean }) {
  const [data, setData] = useState<EnrollData | null>(null);
  const [pending, start] = useTransition();
  if (!data?.factorId)
    return (
      <div className="space-y-3 text-sm text-neutral-700">
        <p>
          {required ? "Para entrar al panel debe activar la verificación en dos pasos." : "Proteja su cuenta con verificación en dos pasos."} Necesita una
          aplicación como Google Authenticator, Microsoft Authenticator o 1Password en su celular.
        </p>
        {data?.error && <p role="alert" className="text-rojo font-semibold">{data.error}</p>}
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => setData(await startEnroll()))}
          className="w-full rounded-md bg-ink px-4 py-3 font-semibold text-white hover:bg-rojo disabled:opacity-60"
        >
          {pending ? "Preparando..." : "Activar verificación en dos pasos"}
        </button>
      </div>
    );
  return (
    <div className="space-y-4 text-sm text-neutral-700">
      <ol className="list-decimal pl-5 space-y-1">
        <li>Abra la aplicación de autenticación y elija &quot;agregar cuenta&quot; o &quot;escanear código QR&quot;.</li>
        <li>Escanee este código (o escriba la clave a mano).</li>
        <li>Escriba abajo los 6 números que aparecen.</li>
      </ol>
      {/* eslint-disable-next-line @next/next/no-img-element -- el QR llega como SVG en data: URL */}
      <img src={data.qr} alt="Código QR para la aplicación de autenticación" width={192} height={192} className="mx-auto rounded bg-white p-2" />
      <p className="text-center text-xs break-all">
        Clave manual: <code className="font-mono">{data.secret}</code>
      </p>
      <CodeForm factorId={data.factorId} label="Código de 6 dígitos" />
    </div>
  );
}
