import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { LiveComposer, LiveEntryActions, LiveToggle } from "./LiveControls";

// 28. Panel de minuto a minuto, pensado para usarse desde el celular en el estadio.
export default async function PanelEnVivo({ params }: PageProps<"/admin/envivo/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireAdminPage();
  const [{ data: post }, { data: entries }] = await Promise.all([
    ctx.supabase.from("posts").select("id, title, slug, status, live_open, kind").eq("id", id).maybeSingle(),
    ctx.supabase.from("live_entries").select("*").eq("post_id", id).order("created_at", { ascending: false }).limit(300),
  ]);
  if (!post) notFound();
  return (
    <div className="space-y-5">
      <Link href={`/admin/publicaciones/${id}`} className="text-sm font-semibold text-rojo">← Volver a la nota</Link>
      <div>
        <h1 className="font-display font-black text-2xl">Minuto a minuto</h1>
        <p className="text-neutral-700">{post.title}</p>
        {post.status !== "published" && (
          <p className="mt-2 rounded-md bg-yellow-50 border border-yellow-300 p-3 text-sm text-yellow-950">
            La nota todavía es un borrador: publíquela para que el público vea las actualizaciones.
          </p>
        )}
        {post.kind !== "envivo" && (
          <p className="mt-2 text-sm text-neutral-600">Consejo: cambie el tipo de pieza a &quot;En vivo&quot; para que se muestre la etiqueta en el sitio.</p>
        )}
      </div>
      <LiveToggle postId={id} open={post.live_open} />
      <LiveComposer postId={id} />
      <ul className="space-y-2">
        {(entries ?? []).map((e) => (
          <li key={e.id} className={`rounded-lg bg-white p-3 border-l-4 ${e.highlight ? "border-rojo" : "border-neutral-200"}`}>
            <div className="flex justify-between gap-2 text-xs text-neutral-500">
              <span className="font-bold text-ink">{e.minute ? `${e.minute}'` : ""}</span>
              <span>{formatDate(e.created_at, true)}</span>
            </div>
            <p className="mt-1 whitespace-pre-line">{e.text}</p>
            <LiveEntryActions id={e.id} postId={id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
