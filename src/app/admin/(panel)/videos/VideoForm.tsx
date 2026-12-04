"use client";
import { useActionState, useState, useTransition } from "react";
import { saveVideo, deleteVideo, type SaveState } from "../../actions";
import { detectPlatform, platformLabel, toEmbed } from "@/lib/embed";
import { isoToCrLocal } from "@/lib/format";
import { uploadVideo } from "@/lib/upload";
import type { Video } from "@/lib/data";
import { TagPicker } from "../TagPicker";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";
const label = "text-sm font-semibold";

export function VideoForm({
  video,
  authors = [],
  stadiums = [],
  tags = [],
  selectedTags = [],
}: {
  video: Video | null;
  authors?: { id: string; name: string }[];
  stadiums?: { id: string; name: string }[];
  tags?: { id: string; name: string; kind: string }[];
  selectedTags?: string[];
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveVideo, {});
  const [mode, setMode] = useState<"link" | "upload">(video?.platform === "upload" ? "upload" : "link");
  const [url, setUrl] = useState(video?.url ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [upErr, setUpErr] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  const platform = mode === "upload" ? (url ? "upload" : null) : detectPlatform(url);
  const embed = platform ? toEmbed(platform, url) : null;

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setUpErr(null);
    try {
      setUrl(await uploadVideo(f, setBusy));
    } catch (err) {
      setUpErr((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <form action={action} className="space-y-4 rounded-lg bg-white p-4 md:p-6">
      <input type="hidden" name="id" value={video?.id ?? ""} />
      <input type="hidden" name="uploaded" value={mode === "upload" ? "1" : "0"} />
      {state.error && <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-rojo">{state.error}</p>}
      {state.ok && state.message && <p role="status" className="rounded-md bg-green-100 border border-green-300 px-4 py-3 text-sm font-semibold text-green-900">{state.message}</p>}

      <div role="radiogroup" aria-label="Origen del video" className="grid grid-cols-2 gap-2">
        {(["link", "upload"] as const).map((m) => (
          <button
            key={m} type="button" role="radio" aria-checked={mode === m}
            onClick={() => { setMode(m); setUrl(""); }}
            className="py-2.5 rounded-md border text-sm font-semibold border-neutral-300 aria-checked:bg-ink aria-checked:text-white aria-checked:border-ink"
          >
            {m === "link" ? "Pegar enlace" : "Subir archivo"}
          </button>
        ))}
      </div>

      {mode === "link" ? (
        <div>
          <label htmlFor="url" className={label}>Enlace de YouTube, TikTok o Instagram</label>
          <input id="url" name="url" type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value.trim())} className={input} placeholder="https://www.tiktok.com/@fdn_cr/video/…" />
          {url && (
            <p className={`text-xs mt-1 ${platform && embed ? "text-green-700" : "text-rojo"}`}>
              {platform && embed ? `Detectado: ${platformLabel[platform]}` : "No se reconoce el enlace. Use el enlace directo al video o reel."}
            </p>
          )}
        </div>
      ) : (
        <div>
          <input type="hidden" name="url" value={url} />
          <label className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-neutral-300 py-8 cursor-pointer hover:border-rojo text-center">
            <span className="font-semibold">{busy ?? (url ? "Video subido ✓ (tocar para cambiar)" : "Elegir video (máx. 50 MB)")}</span>
            <span className="text-xs text-neutral-500">MP4 recomendado. Para videos largos use YouTube.</span>
            <input type="file" accept="video/*" className="sr-only" onChange={onFile} disabled={!!busy} />
          </label>
          {upErr && <p role="alert" className="text-sm text-rojo mt-2">{upErr}</p>}
        </div>
      )}

      {embed && (
        <div className={`relative overflow-hidden rounded-md bg-ink ${embed.kind === "video" || embed.vertical ? "aspect-[9/16] max-w-[240px]" : "aspect-video max-w-md"}`}>
          {embed.kind === "iframe" ? (
            <iframe src={embed.src} title="Vista previa" className="absolute inset-0 w-full h-full border-0" loading="lazy" allowFullScreen />
          ) : (
            <video src={embed.src} controls playsInline className="absolute inset-0 w-full h-full object-contain" />
          )}
        </div>
      )}

      <div>
        <label htmlFor="title" className={label}>Título</label>
        <input id="title" name="title" required maxLength={200} defaultValue={video?.title} className={input} />
      </div>
      <div>
        <label htmlFor="description" className={label}>Descripción</label>
        <textarea id="description" name="description" rows={3} maxLength={1000} defaultValue={video?.description} className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="v_author" className={label}>Quién aparece o lo grabó</label>
          <select id="v_author" name="author_id" defaultValue={video?.author_id ?? ""} className={input}>
            <option value="">Equipo FDN</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="v_stadium" className={label}>Estadio</label>
          <select id="v_stadium" name="stadium_id" defaultValue={video?.stadium_id ?? ""} className={input}>
            <option value="">Ninguno</option>
            {stadiums.map((st) => (
              <option key={st.id} value={st.id}>{st.name}</option>
            ))}
          </select>
        </div>
      </div>
      {tags.length > 0 && <TagPicker tags={tags} selected={selectedTags} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="published_at" className={label}>Fecha (hora de Costa Rica)</label>
          <input id="published_at" name="published_at" type="datetime-local" defaultValue={isoToCrLocal(video?.published_at ?? null)} className={input} />
        </div>
        <div>
          <label htmlFor="status" className={label}>Estado</label>
          <select id="status" name="status" defaultValue={video?.status ?? "published"} className={input}>
            <option value="published">Publicado</option>
            <option value="draft">Oculto (borrador)</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={pending || !!busy} className="px-5 py-2.5 rounded-md text-sm font-semibold bg-rojo text-white hover:bg-rojo-oscuro disabled:opacity-50">
          {pending ? "Guardando…" : video ? "Guardar cambios" : "Agregar video"}
        </button>
        {video && (
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (window.confirm("¿Eliminar este video del sitio? No se puede deshacer.")) startDelete(() => deleteVideo(video.id));
            }}
            className="text-sm font-semibold text-rojo underline"
          >
            {deleting ? "Eliminando…" : "Eliminar"}
          </button>
        )}
      </div>
    </form>
  );
}
