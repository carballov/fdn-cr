import Link from "next/link";
import { Suspense } from "react";
import { adminClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Flash } from "./Flash";

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const ctx = await adminClient();
  const sp = await searchParams;
  const filter = sp.ver === "borradores" ? "draft" : sp.ver === "publicadas" ? "published" : null;
  let q = ctx!.supabase
    .from("posts")
    .select("id, title, slug, status, featured, published_at, updated_at, category:categories(name)")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (filter) q = q.eq("status", filter);
  const { data: posts, error } = await q;

  const tabs = [
    { key: undefined, label: "Todas" },
    { key: "borradores", label: "Borradores" },
    { key: "publicadas", label: "Publicadas" },
  ];

  return (
    <div>
      <Suspense><Flash /></Suspense>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display font-black text-2xl">Publicaciones</h1>
        <Link
          href="/admin/publicaciones/nueva"
          className="bg-rojo text-white font-semibold px-4 py-2.5 rounded-md hover:bg-rojo-oscuro"
        >
          + Nueva
        </Link>
      </div>
      <nav aria-label="Filtrar" className="mt-4 flex gap-2">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.key ? `/admin?ver=${t.key}` : "/admin"}
            aria-current={sp.ver === t.key ? "page" : undefined}
            className="px-3 py-1.5 rounded-full text-sm font-semibold bg-white border border-neutral-300 aria-[current=page]:bg-ink aria-[current=page]:text-white aria-[current=page]:border-ink"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {error && <p className="mt-4 text-rojo">Error al cargar: {error.message}</p>}
      {posts && posts.length === 0 ? (
        <div className="mt-8 rounded-lg bg-white p-8 text-center">
          <p className="text-neutral-600">Todavía no hay publicaciones aquí.</p>
          <Link href="/admin/publicaciones/nueva" className="inline-block mt-4 font-semibold text-rojo">
            Escribir la primera →
          </Link>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
          {posts?.map((p) => {
            const cat = (p.category as unknown as { name: string } | null)?.name;
            return (
              <li key={p.id}>
                <Link href={`/admin/publicaciones/${p.id}`} className="block px-4 py-3 hover:bg-neutral-50">
                  <div className="flex items-start gap-2">
                    <span
                      className={`shrink-0 mt-0.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        p.status === "published" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-900"
                      }`}
                    >
                      {p.status === "published" ? "Publicada" : "Borrador"}
                    </span>
                    {p.featured && (
                      <span className="shrink-0 mt-0.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rojo text-white">
                        Destacada
                      </span>
                    )}
                  </div>
                  <p className="font-semibold mt-1">{p.title}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {cat ? `${cat} · ` : ""}
                    {p.status === "published"
                      ? `Publicada ${formatDate(p.published_at, true)}`
                      : `Editada ${formatDate(p.updated_at, true)}`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
