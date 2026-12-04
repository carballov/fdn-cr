import { adminClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { CopyEmails } from "./CopyEmails";

export default async function AdminBoletin() {
  const ctx = await adminClient();
  const { data } = await ctx!.supabase.from("subscribers").select("email, created_at").order("created_at", { ascending: false }).limit(5000);
  const subs = data ?? [];
  return (
    <div>
      <h1 className="font-display font-black text-2xl">Boletín</h1>
      <p className="mt-1 text-neutral-600">{subs.length} suscriptor{subs.length === 1 ? "" : "es"}</p>
      <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-300 p-4 text-sm text-yellow-950">
        PENDIENTE: el envío automático necesita una cuenta en un servicio de correo (por ejemplo Resend). Mientras tanto puede
        copiar los correos o descargarlos y enviarlos con copia oculta (CCO).
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyEmails emails={subs.map((s) => s.email)} />
        <a href="/admin/boletin-csv" className="px-4 py-2.5 rounded-md border border-neutral-300 bg-white text-sm font-semibold hover:border-rojo">
          Descargar CSV
        </a>
      </div>
      <ul className="mt-4 divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
        {subs.map((s) => (
          <li key={s.email} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="break-all">{s.email}</span>
            <span className="text-neutral-500 shrink-0">{formatDate(s.created_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
