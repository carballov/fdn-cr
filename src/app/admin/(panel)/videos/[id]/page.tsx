import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/supabase/server";
import type { Video } from "@/lib/data";
import { VideoForm } from "../VideoForm";

export default async function EditarVideo({ params }: PageProps<"/admin/videos/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireAdminPage();
  const [{ data: authors }, { data: stadiums }, { data: tags }] = await Promise.all([
    ctx.supabase.from("authors").select("id, name").order("sort_order"),
    ctx.supabase.from("stadiums").select("id, name").order("name"),
    ctx.supabase.from("tags").select("id, name, kind").order("name"),
  ]);
  const [{ data }, { data: vt }] = await Promise.all([
    ctx.supabase.from("videos").select("*").eq("id", id).maybeSingle(),
    ctx.supabase.from("video_tags").select("tag_id").eq("video_id", id),
  ]);
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/videos" className="text-sm font-semibold text-rojo">← Videos</Link>
      <h1 className="font-display font-black text-2xl my-4">Editar video</h1>
      <VideoForm video={data as Video} authors={authors ?? []} stadiums={stadiums ?? []} tags={tags ?? []} selectedTags={(vt ?? []).map((t) => t.tag_id)} />
    </div>
  );
}
