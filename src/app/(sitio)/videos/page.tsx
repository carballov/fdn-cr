import type { Metadata } from "next";
import Link from "next/link";
import { getVideosPage } from "@/lib/data";
import { VideoCard } from "@/components/VideoCard";
import { platformLabel } from "@/lib/embed";

export const metadata: Metadata = {
  title: "Clips y videos",
  description: "Clips, análisis, noticieros y coberturas desde el estadio de FDN Costa Rica.",
  alternates: { canonical: "/videos" },
};

const PER_PAGE = 12;
const filters = [
  { key: "", label: "Todos" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "instagram", label: "Instagram" },
];

export default async function Videos({ searchParams }: PageProps<"/videos">) {
  const sp = await searchParams;
  const platform = typeof sp.plataforma === "string" && sp.plataforma in platformLabel ? sp.plataforma : "";
  const page = Math.max(1, Number(sp.pagina) || 1);
  const { videos, total } = await getVideosPage({ limit: PER_PAGE, page, platform: platform || undefined });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (p: number, pl = platform) => {
    const q = new URLSearchParams();
    if (pl) q.set("plataforma", pl);
    if (p > 1) q.set("pagina", String(p));
    const s = q.toString();
    return `/videos${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-2">
        <h1 className="rotulo text-3xl">Clips y videos</h1>
        <Link href="/estadios" className="text-sm font-semibold text-rojo hover:underline">Ver por estadio →</Link>
      </div>
      <nav aria-label="Filtrar por plataforma" className="mt-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={href(1, f.key)}
            aria-current={platform === f.key ? "page" : undefined}
            className="px-3 py-1.5 rounded-full text-sm font-semibold border border-neutral-300 hover:border-rojo aria-[current=page]:bg-ink aria-[current=page]:text-white aria-[current=page]:border-ink"
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {videos.length === 0 ? (
        <p className="mt-10 text-neutral-600">No hay videos en esta sección todavía.</p>
      ) : (
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Páginas" className="mt-10 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={href(page - 1)} className="px-4 py-2 rounded-md border border-neutral-300 font-semibold hover:border-rojo">← Anteriores</Link>
          )}
          <span className="px-3 text-sm text-neutral-600">Página {page} de {pages}</span>
          {page < pages && (
            <Link href={href(page + 1)} className="px-4 py-2 rounded-md border border-neutral-300 font-semibold hover:border-rojo">Siguientes →</Link>
          )}
        </nav>
      )}
    </div>
  );
}
