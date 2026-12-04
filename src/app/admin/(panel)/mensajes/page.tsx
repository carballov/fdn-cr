import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { MessageActions } from "./MessageActions";

type Msg = { id: string; name: string; email: string; subject: string; message: string; read: boolean; created_at: string };

export default async function Mensajes() {
  const ctx = await requireAdminPage();
  const { data, error } = await ctx.supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(200);
  const msgs = (data ?? []) as Msg[];
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="font-display font-black text-2xl">Mensajes</h1>
        <a href="/admin/boletin" className="text-sm font-semibold text-rojo">Suscriptores del boletín →</a>
      </div>
      {error && <p className="text-rojo">No se pudieron cargar los mensajes. Recargue la página.</p>}
      {msgs.length === 0 ? (
        <p className="rounded-lg bg-white p-8 text-center text-neutral-600">No hay mensajes todavía.</p>
      ) : (
        <ul className="space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className={`rounded-lg bg-white p-4 border-l-4 ${m.read ? "border-neutral-200" : "border-rojo"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {!m.read && <span className="sr-only">Sin leer: </span>}
                  {m.name}
                </p>
                <time className="text-xs text-neutral-500" dateTime={m.created_at}>{formatDate(m.created_at, true)}</time>
              </div>
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Su mensaje a FDN"))}`} className="text-sm text-rojo break-all">
                {m.email}
              </a>
              {m.subject && <p className="mt-2 font-semibold text-sm">{m.subject}</p>}
              <p className="mt-1 text-sm whitespace-pre-line text-neutral-800">{m.message}</p>
              <MessageActions id={m.id} read={m.read} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
