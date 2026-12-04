import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/supabase/server";
import type { Author } from "@/lib/data";
import { AuthorForm } from "../AuthorForm";

export default async function EditarAutor({ params }: PageProps<"/admin/equipo/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireAdminPage();
  const { data } = await ctx.supabase.from("authors").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/equipo" className="text-sm font-semibold text-rojo">← Equipo</Link>
      <h1 className="font-display font-black text-2xl my-4">Editar perfil</h1>
      <AuthorForm author={data as Author} />
    </div>
  );
}
