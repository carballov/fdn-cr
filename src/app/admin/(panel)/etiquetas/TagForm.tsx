"use client";
import { useActionState } from "react";
import { saveTag, type SaveState } from "../../actions";

const input = "mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";

export function TagForm() {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveTag, {});
  return (
    <form action={action} className="rounded-lg bg-white p-4 grid gap-3 sm:grid-cols-[2fr_1fr_2fr_auto] sm:items-end">
      <div>
        <label htmlFor="t_name" className="text-sm font-semibold">Nueva etiqueta</label>
        <input id="t_name" name="name" required maxLength={80} placeholder="Ej.: Joel Campbell" className={input} />
      </div>
      <div>
        <label htmlFor="t_kind" className="text-sm font-semibold">Tipo</label>
        <select id="t_kind" name="kind" className={input} defaultValue="jugador">
          <option value="equipo">Equipo</option>
          <option value="jugador">Jugador</option>
          <option value="tema">Tema</option>
        </select>
      </div>
      <div>
        <label htmlFor="t_kw" className="text-sm font-semibold">Palabras clave (separadas por coma)</label>
        <input id="t_kw" name="keywords" maxLength={300} placeholder="campbell, joel" className={input} />
      </div>
      <button type="submit" disabled={pending} className="h-11 px-4 rounded-md bg-rojo text-white text-sm font-semibold disabled:opacity-50">
        {pending ? "…" : "Agregar"}
      </button>
      {state.error && <p role="alert" className="sm:col-span-4 text-sm text-rojo font-semibold">{state.error}</p>}
      {state.ok && <p role="status" className="sm:col-span-4 text-sm text-green-800 font-semibold">{state.message}</p>}
    </form>
  );
}
