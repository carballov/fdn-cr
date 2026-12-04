import { adminClient } from "@/lib/supabase/server";

// 29. Respaldo: descarga en un archivo JSON todo el contenido del sitio.
const TABLES = [
  "posts", "categories", "authors", "videos", "stadiums", "tags", "post_tags", "video_tags",
  "polls", "messages", "subscribers", "live_entries", "post_views",
] as const;

export async function GET() {
  const ctx = await adminClient();
  if (!ctx) return new Response("No autorizado", { status: 401 });
  const out: Record<string, unknown> = { generado: new Date().toISOString(), sitio: "FDN Costa Rica" };
  for (const t of TABLES) {
    const { data, error } = await ctx.supabase.from(t).select("*").limit(50000);
    if (error) console.error(`[respaldo] ${t}:`, error);
    out[t] = error ? { error: "No se pudo leer esta tabla." } : data;
  }
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="respaldo-fdn-${day}.json"`,
    },
  });
}
