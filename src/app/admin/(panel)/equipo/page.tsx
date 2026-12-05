import Link from "next/link";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/server";
import type { Author } from "@/lib/data";
import { Avatar } from "@/components/Avatar";
import { AuthorForm } from "./AuthorForm";
import { Flash } from "../Flash";

export default async function AdminEquipo() {
  const ctx = await requireAdminPage();
  const { data } = await ctx.supabase.from("authors").select("*").order("sort_order").order("name");
  const authors = (data ?? []) as Author[];
  return (
    <div className="space-y-8">
      <Suspense><Flash /></Suspense>
      <section>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1 className="font-display font-black text-2xl">Equipo</h1>
          <Link href="/admin/etiquetas" className="text-sm font-semibold text-rojo">Etiquetas →</Link>
        </div>
        <ul className="divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
          {authors.map((a) => (
            <li key={a.id}>
              <Link href={`/admin/equipo/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-50">
                <Avatar src={a.photo_url} name={a.name} size={44} />
                <div className="flex-1">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-xs text-neutral-500">{a.role}</p>
                </div>
                {a.bio_draft && <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-100 text-yellow-900">Bio sin aprobar</span>}
                {!a.active && <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-neutral-200">Oculto</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-display font-black text-xl mb-3">Agregar persona</h2>
        <AuthorForm author={null} />
      </section>
    </div>
  );
}
