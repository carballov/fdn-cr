import Link from "next/link";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Flash } from "./Flash";

function daysAgoIso(n: number) {
  return new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
}

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const ctx = await requireAdminPage();
  const sp = await searchParams;
  const filter = sp.ver === "borradores" ? "draft" : sp.ver === "publicadas" ? "published" : null;
  let q = ctx.supabase
    .from("posts")
    .select("id, title, slug, status, featured, published_at, updated_at, category:categories(name)")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (filter) q = q.eq("status", filter);
  const since7 = daysAgoIso(7);
  const [{ data: posts, error }, { data: views }] = await Promise.all([
    q,
    ctx.supabase.from("post_views").select("post_id, day, views").limit(10000),
  ]);
  // 16. Visitas por publicación (propias, sin cookies)
  const total = new Map<string, number>();
  let week = 0;
  let all = 0;
  for (const v of views ?? []) {
    total.set(v.post_id, (total.get(v.post_id) ?? 0) + v.views);
    all += v.views;
    if (v.day >= since7) week += v.views;
  }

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
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-white p-4">
          <dt className="text-xs uppercase tracking-wider text-neutral-500">Lecturas últimos 7 días</dt>
          <dd className="font-display font-black text-3xl">{week.toLocaleString("es-CR")}</dd>
        </div>
        <div className="rounded-lg bg-white p-4">
          <dt className="text-xs uppercase tracking-wider text-neutral-500">Lecturas en total</dt>
          <dd className="font-display font-black text-3xl">{all.toLocaleString("es-CR")}</dd>
        </div>
      </dl>
      <nav aria-label="Herramientas" className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/etiquetas" className="rounded-md bg-white border border-neutral-300 px-3 py-2 font-semibold hover:border-rojo">Etiquetas</Link>
        <Link href="/admin/boletin" className="rounded-md bg-white border border-neutral-300 px-3 py-2 font-semibold hover:border-rojo">Boletín</Link>
        <a href="/admin/respaldo" className="rounded-md bg-white border border-neutral-300 px-3 py-2 font-semibold hover:border-rojo">Descargar respaldo</a>
        <a href="/prensa" target="_blank" className="rounded-md bg-white border border-neutral-300 px-3 py-2 font-semibold hover:border-rojo">Kit de prensa</a>
      </nav>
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
      {error && <p className="mt-4 text-rojo">No se pudieron cargar las publicaciones. Recargue la página.</p>}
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
                      ? `Publicada ${formatDate(p.published_at, true)} · ${(total.get(p.id) ?? 0).toLocaleString("es-CR")} lecturas`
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
