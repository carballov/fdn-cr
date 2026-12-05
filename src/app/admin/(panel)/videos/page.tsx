import Link from "next/link";
import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { platformLabel } from "@/lib/embed";
import type { Video } from "@/lib/data";
import { VideoForm } from "./VideoForm";
import { Flash } from "../Flash";

export default async function AdminVideos() {
  const ctx = await requireAdminPage();
  const [{ data: authors }, { data: stadiums }, { data: tags }] = await Promise.all([
    ctx.supabase.from("authors").select("id, name").order("sort_order"),
    ctx.supabase.from("stadiums").select("id, name").order("name"),
    ctx.supabase.from("tags").select("id, name, kind").order("name"),
  ]);
  const { data } = await ctx.supabase.from("videos").select("*").order("published_at", { ascending: false }).limit(200);
  const videos = (data ?? []) as Video[];
  return (
    <div className="space-y-8">
      <Suspense><Flash /></Suspense>
      <section>
        <h1 className="font-display font-black text-2xl mb-4">Agregar video</h1>
        <VideoForm video={null} authors={authors ?? []} stadiums={stadiums ?? []} tags={tags ?? []} />
      </section>
      <section>
        <h2 className="font-display font-black text-xl mb-3">Videos ({videos.length})</h2>
        {videos.length === 0 ? (
          <p className="text-neutral-600">Todavía no hay videos.</p>
        ) : (
          <ul className="divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
            {videos.map((v) => (
              <li key={v.id}>
                <Link href={`/admin/videos/${v.id}`} className="block px-4 py-3 hover:bg-neutral-50">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-neutral-200">{platformLabel[v.platform]}</span>
                  {v.status === "draft" && <span className="ml-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-100 text-yellow-900">Oculto</span>}
                  <p className="font-semibold mt-1">{v.title}</p>
                  <p className="text-xs text-neutral-500">{formatDate(v.published_at, true)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
