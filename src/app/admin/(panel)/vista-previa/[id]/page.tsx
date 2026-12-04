import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/supabase/server";
import { ArticleView } from "@/components/ArticleView";
import type { Poll, Post } from "@/lib/data";

// 15. Vista previa: la nota tal como se verá publicada (solo administración).
export default async function VistaPrevia({ params }: PageProps<"/admin/vista-previa/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireAdminPage();
  const [{ data: post }, { data: poll }, { data: stadiums }] = await Promise.all([
    ctx.supabase
      .from("posts")
      .select("*, category:categories(id, name, slug), writer:authors(id, slug, name, role, photo_url)")
      .eq("id", id)
      .maybeSingle(),
    ctx.supabase.from("polls").select("id, post_id, question, options").eq("post_id", id).maybeSingle(),
    ctx.supabase.from("stadiums").select("id, slug, name"),
  ]);
  if (!post) notFound();
  const p = { ...(post as Post), published_at: (post as Post).published_at ?? new Date().toISOString() };
  return (
    <div className="-mx-4 -my-6 bg-white">
      <div className="sticky top-14 z-20 bg-yellow-100 border-b border-yellow-300 px-4 py-2 text-sm text-yellow-950 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Vista previa</strong> · {p.status === "published" ? "Publicada" : "Borrador, todavía no es visible al público"}
        </span>
        <Link href={`/admin/publicaciones/${id}`} className="font-semibold underline">Volver a editar</Link>
      </div>
      <ArticleView post={p} poll={poll as Poll | null} stadium={(stadiums ?? []).find((s) => s.id === p.stadium_id) ?? null} preview />
    </div>
  );
}
