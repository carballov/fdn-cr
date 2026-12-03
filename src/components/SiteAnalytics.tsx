"use client";
import { Analytics } from "@vercel/analytics/next";

// Visitas sin cookies (Vercel Web Analytics). No cuenta las visitas al panel.
export function SiteAnalytics() {
  return <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith("/admin") ? null : e)} />;
}
