import { requireAdminPage } from "@/lib/supabase/server";
import { PostEditor } from "../PostEditor";

export default async function NuevaPublicacion() {
  const ctx = await requireAdminPage();
  const [{ data: categories }, { data: authors }, { data: stadiums }, { data: tags }] = await Promise.all([
    ctx.supabase.from("categories").select("id, name, slug").order("name"),
    ctx.supabase.from("authors").select("id, name, active").order("sort_order"),
    ctx.supabase.from("stadiums").select("id, name").order("name"),
    ctx.supabase.from("tags").select("id, name, kind").order("name"),
  ]);
  return (
    <div>
      <h1 className="font-display font-black text-2xl mb-4">Nueva publicación</h1>
      <PostEditor post={null} categories={categories ?? []} authors={authors ?? []} stadiums={stadiums ?? []} tags={tags ?? []} />
    </div>
  );
}
