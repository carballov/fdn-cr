import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { THEME_SCRIPT } from "./src/lib/theme-script";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : "hfmovjrzugcserwjbwjf.supabase.co";

const isDev = process.env.NODE_ENV === "development";

// Hash del script del modo oscuro (src/lib/theme-script.ts) para permitirlo sin 'unsafe-inline'.
const themeHash = `'sha256-${createHash("sha256").update(THEME_SCRIPT).digest("base64")}'`;

// Política de contenido (CSP). Va en modo "Report-Only": el navegador NO bloquea nada,
// solo avisa en la consola lo que bloquearía. Antes de pasarla a modo obligatorio:
//  - Next.js agrega scripts en línea propios (datos de la página). Con esta política
//    aparecerán como avisos. Para hacerla obligatoria hay que pasar a nonces
//    (ver node_modules/next/dist/docs/app/guides/content-security-policy.md), lo que
//    vuelve dinámicas las páginas, o aceptar 'unsafe-inline' en script-src.
//  - Revisar la consola en portada, artículo con video, /videos, /admin y subida de fotos.
const csp = [
  // cdn.jsdelivr.net: browser-image-compression carga ahí el código de su worker al comprimir fotos.
  "default-src 'self'",
  `script-src 'self' ${themeHash} https://va.vercel-scripts.com https://cdn.jsdelivr.net https://challenges.cloudflare.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://${supabaseHost} https://i.ytimg.com https://*.tiktokcdn.com https://*.cdninstagram.com https://a.espncdn.com`,
  `media-src 'self' blob: https://${supabaseHost}`,
  "font-src 'self' data:",
  `connect-src 'self' https://${supabaseHost} wss://${supabaseHost} https://va.vercel-scripts.com https://vitals.vercel-insights.com`,
  "frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com https://www.tiktok.com https://www.instagram.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
