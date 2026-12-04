"use client";
import { toggleSaved, useSaved } from "@/lib/saved";

export function SaveButton({ slug, className = "", withLabel = false }: { slug: string; className?: string; withLabel?: boolean }) {
  const saved = useSaved().includes(slug);
  const label = saved ? "Quitar de guardados" : "Guardar para leer después";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(slug);
      }}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : label}
      title={label}
      className={`inline-flex items-center gap-1.5 rounded-full p-2 transition-colors ${
        saved ? "text-rojo" : "text-neutral-400 hover:text-ink"
      } ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
      </svg>
      {withLabel && <span className="text-sm font-semibold">{saved ? "Guardado" : "Guardar"}</span>}
    </button>
  );
}
