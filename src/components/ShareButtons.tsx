"use client";
import { useState } from "react";
import { SocialIcon } from "./SocialIcon";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, cls: "bg-green-700 text-white" },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, cls: "bg-[#1877F2] text-white" },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}`, cls: "bg-ink text-white" },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* el navegador no permite copiar: no hacemos nada */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Compartir esta publicación">
      <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 mr-1">Compartir</span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:opacity-90 ${l.cls}`}
        >
          {l.name === "WhatsApp" ? (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
            </svg>
          ) : (
            <SocialIcon name={l.name} className="w-4 h-4" />
          )}
          {l.name}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold border border-neutral-300 hover:border-rojo"
      >
        {copied ? "¡Enlace copiado!" : "Copiar enlace"}
      </button>
      <span className="sr-only" role="status">{copied ? "Enlace copiado" : ""}</span>
    </div>
  );
}
