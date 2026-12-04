import type { Video } from "@/lib/data";
import { toEmbed, platformLabel } from "@/lib/embed";
import { formatDate } from "@/lib/format";
import { TagChips } from "./TagChips";

export function VideoCard({ video }: { video: Video }) {
  const embed = toEmbed(video.platform, video.url);
  const vertical = embed?.kind === "video" ? true : embed?.vertical;
  return (
    <article className="flex flex-col">
      <div
        className={`relative w-full overflow-hidden rounded-md bg-ink ${
          vertical ? "aspect-[9/16] max-w-sm mx-auto" : "aspect-video"
        }`}
      >
        {embed?.kind === "iframe" && (
          <iframe
            src={embed.src}
            title={video.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 w-full h-full border-0"
          />
        )}
        {embed?.kind === "video" && (
          <video
            src={embed.src}
            controls
            preload="metadata"
            playsInline
            className="absolute inset-0 w-full h-full object-contain"
          >
            Tu navegador no puede reproducir este video.
          </video>
        )}
        {!embed && (
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 flex items-center justify-center text-white underline"
          >
            Ver video en {platformLabel[video.platform]}
          </a>
        )}
      </div>
      <div className="pt-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-rojo">
          {platformLabel[video.platform]}
        </p>
        <h3 className="font-display font-extrabold text-lg leading-snug mt-1">{video.title}</h3>
        {video.description && (
          <p className="text-sm text-neutral-700 mt-1 whitespace-pre-line">{video.description}</p>
        )}
        <TagChips tags={video.tags} className="mt-2" />
        <p className="text-xs text-neutral-600 mt-2">
          <time dateTime={video.published_at}>{formatDate(video.published_at)}</time>
          {video.platform !== "upload" && (
            <>
              {" · "}
              <a href={video.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                Abrir en {platformLabel[video.platform]}
              </a>
            </>
          )}
        </p>
      </div>
    </article>
  );
}
