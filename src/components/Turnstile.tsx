"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Agrega al formulario el campo oculto "cf-turnstile-response". Solo aparece un reto visible
// si Cloudflare lo considera necesario. Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY no hace nada.
// resetKey: cambiarlo después de cada envío pide un token nuevo (cada token sirve una vez).
export function Turnstile({ resetKey, theme = "auto" }: { resetKey?: unknown; theme?: "auto" | "light" | "dark" }) {
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [loaded, setLoaded] = useState(() => typeof window !== "undefined" && Boolean(window.turnstile));

  useEffect(() => {
    if (!SITE_KEY || !loaded || !ref.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(ref.current, {
      sitekey: SITE_KEY,
      appearance: "interaction-only",
      theme,
      language: "es",
      "refresh-expired": "auto",
    });
    return () => {
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [loaded, theme]);

  useEffect(() => {
    if (widget.current && resetKey !== undefined) window.turnstile?.reset(widget.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setLoaded(true)} />
      <div ref={ref} className="mt-2 empty:hidden" />
    </>
  );
}
