import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { writeClient } from "@/lib/supabase/service";

// 24. Importa automáticamente los videos nuevos del canal de YouTube de FDN.
// Vercel Cron llama a esta ruta una vez al día con el token CRON_SECRET.
// Comparación en tiempo constante (no revela por tiempo cuántos caracteres acertó).
function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !sameSecret(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return new Response("No autorizado", { status: 401 });
  }
  const channel = process.env.YOUTUBE_CHANNEL_ID;
  if (!channel) return Response.json({ error: "Falta YOUTUBE_CHANNEL_ID" }, { status: 500 });

  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`, { cache: "no-store" });
  if (!res.ok) return Response.json({ error: `YouTube respondió ${res.status}` }, { status: 502 });
  const xml = await res.text();

  const decode = (s: string) =>
    s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
    const e = m[1];
    const pick = (re: RegExp) => decode(e.match(re)?.[1] ?? "").trim();
    const desc = pick(/<media:description>([\s\S]*?)<\/media:description>/);
    return {
      id: pick(/<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: pick(/<title>([\s\S]*?)<\/title>/),
      published: pick(/<published>([^<]+)<\/published>/),
      // Primer párrafo de la descripción, sin la lista de redes.
      description: desc.split(/\n\s*\n/)[0].slice(0, 400),
    };
  });

  // Con SUPABASE_SECRET_KEY la función solo es ejecutable desde el servidor (B-04).
  const supabase = writeClient();
  let added = 0;
  const errors: string[] = [];
  for (const v of entries) {
    // Solo IDs de YouTube válidos: la URL se arma aquí, nunca se copia del feed.
    if (!/^[\w-]{6,20}$/.test(v.id)) continue;
    const { data, error } = await supabase.rpc("import_youtube_video", {
      p_token: secret,
      p_title: v.title,
      p_description: v.description,
      p_url: `https://www.youtube.com/watch?v=${v.id}`,
      p_published: v.published,
    });
    if (error) {
      console.error("[cron youtube]", v.id, error);
      errors.push(`${v.id}: error al importar`);
    }
    else if (data) added++;
  }
  if (added) {
    revalidatePath("/");
    revalidatePath("/videos");
  }
  return Response.json({ revisados: entries.length, nuevos: added, errores: errors });
}
