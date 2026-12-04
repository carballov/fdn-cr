import { notFound } from "next/navigation";
import { Suspense } from "react";
import { adminClient } from "@/lib/supabase/server";
import type { Post } from "@/lib/data";
import { PostEditor } from "../PostEditor";
import { Flash } from "../../Flash";

export default async function EditarPublicacion({ params }: PageProps<"/admin/publicaciones/[id]">) {
  const { id } = await params;
  const ctx = await adminClient();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [{ data: post }, { data: categories }, { data: authors }, { data: stadiums }, { data: poll }] = await Promise.all([
    ctx!.supabase.from("posts").select("*").eq("id", id).maybeSingle(),
    ctx!.supabase.from("categories").select("id, name, slug").order("name"),
    ctx!.supabase.from("authors").select("id, name, active").order("sort_order"),
    ctx!.supabase.from("stadiums").select("id, name").order("name"),
    ctx!.supabase.from("polls").select("question, options").eq("post_id", id).maybeSingle(),
  ]);
  if (!post) notFound();
  return (
    <div>
      <Suspense><Flash /></Suspense>
      <h1 className="font-display font-black text-2xl mb-4">Editar publicación</h1>
      <PostEditor post={post as Post} categories={categories ?? []} authors={authors ?? []} stadiums={stadiums ?? []} poll={poll} />
    </div>
  );
}
