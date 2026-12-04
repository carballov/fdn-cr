import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { CopyEmails } from "./CopyEmails";
import { SendForm } from "./SendForm";
import { mailProvider, mailReady } from "@/lib/mailer";

export default async function AdminBoletin() {
  const ctx = await requireAdminPage();
  // Antes de aplicar la migración 20261205010000 no existe la columna "confirmed".
  const withStatus = await ctx.supabase.from("subscribers").select("email, created_at, confirmed").order("created_at", { ascending: false }).limit(5000);
  const migrated = withStatus.error?.code !== "42703";
  const legacy = migrated ? null : await ctx.supabase.from("subscribers").select("email, created_at").order("created_at", { ascending: false }).limit(5000);
  const subs: { email: string; created_at: string; confirmed?: boolean }[] = (migrated ? withStatus.data : legacy?.data) ?? [];
  const confirmed = migrated ? subs.filter((s) => s.confirmed) : subs;
  const provider = mailProvider();
  return (
    <div>
      <h1 className="font-display font-black text-2xl">Boletín</h1>
      <p className="mt-1 text-neutral-600">
        {confirmed.length} confirmado{confirmed.length === 1 ? "" : "s"}
        {migrated && ` · ${subs.length - confirmed.length} sin confirmar (no reciben el boletín)`}
      </p>
      {!migrated && (
        <p className="mt-2 text-sm text-yellow-900">Falta aplicar la migración del boletín con confirmación: por ahora no se puede enviar desde aquí.</p>
      )}
      {provider === "gmail" && (
        <p className="mt-2 text-sm text-neutral-600">Enviando con Gmail. Recomendado: configurar Resend (RESEND_API_KEY y NEWSLETTER_FROM) para mejor entrega.</p>
      )}
      {!mailReady() && (
        <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-300 p-4 text-sm text-yellow-950 space-y-1">
          <p className="font-semibold">PENDIENTE: activar el envío desde futboldebateynoticias@gmail.com</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>En esa cuenta de Google, active la verificación en 2 pasos.</li>
            <li>Entre a myaccount.google.com/apppasswords y cree una contraseña de aplicación llamada &quot;FDN web&quot;.</li>
            <li>En Vercel → proyecto fdn-cr → Settings → Environment Variables, agregue GMAIL_APP_PASSWORD con esa contraseña y vuelva a desplegar.</li>
          </ol>
          <p>Alternativa recomendada: crear una cuenta en Resend, verificar el dominio y agregar RESEND_API_KEY y NEWSLETTER_FROM en Vercel.</p>
          <p>Mientras tanto puede copiar los correos y enviarlos con copia oculta (CCO).</p>
        </div>
      )}
      <div className="mt-4">
        <SendForm ready={mailReady() && migrated} count={confirmed.length} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyEmails emails={confirmed.map((s) => s.email)} />
        <a href="/admin/boletin-csv" className="px-4 py-2.5 rounded-md border border-neutral-300 bg-white text-sm font-semibold hover:border-rojo">
          Descargar CSV
        </a>
      </div>
      <ul className="mt-4 divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
        {subs.map((s) => (
          <li key={s.email} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="break-all">{s.email}</span>
            <span className="text-neutral-500 shrink-0">
              {migrated && !s.confirmed && "sin confirmar · "}
              {formatDate(s.created_at)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
