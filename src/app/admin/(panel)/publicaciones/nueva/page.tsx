import { adminClient } from "@/lib/supabase/server";
import { PostEditor } from "../PostEditor";

export default async function NuevaPublicacion() {
  const ctx = await adminClient();
  const { data: categories } = await ctx!.supabase.from("categories").select("id, name, slug").order("name");
  return (
    <div>
      <h1 className="font-display font-black text-2xl mb-4">Nueva publicación</h1>
      <PostEditor post={null} categories={categories ?? []} />
    </div>
  );
}
