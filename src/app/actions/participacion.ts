"use server";
import { createHash } from "node:crypto";
import { writeClient } from "@/lib/supabase/service";
import { allow } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// "Función no encontrada": la migración 20261205020000 aún no está aplicada.
const missingFn = (e: { code?: string } | null) => e?.code === "PGRST202" || e?.code === "42883";

let warnedSalt = false;
// Huella anónima del visitante: hash(sal secreta + fecha de Costa Rica + IP + navegador).
// No se guarda la IP. Cambia cada día, así que no permite seguir a nadie entre días.
async function visitorHash(): Promise<string> {
  const { ip, ua } = await clientInfo();
  const salt = process.env.VOTE_SALT;
  if (!salt && !warnedSalt) {
    console.warn("[participacion] Falta VOTE_SALT: la huella de votantes es más fácil de adivinar.");
    warnedSalt = true;
  }
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/Costa_Rica" });
  return createHash("sha256").update(`${salt ?? "fdn-sin-sal"}|${day}|${ip}|${ua}`).digest("hex");
}

export type VoteResult = { ok: boolean; error?: string };

// B-01: el voto se registra desde el servidor; el navegador ya no elige su identificador.
export async function castVote(pollId: string, option: number): Promise<VoteResult> {
  if (!UUID_RE.test(pollId) || !Number.isInteger(option) || option < 0 || option > 3) return { ok: false, error: "Voto no válido." };
  const voter = await visitorHash();
  if (!(await allow("vote", voter))) return { ok: false, error: "Demasiados votos desde esta conexión. Intente más tarde." };
  const { error } = await writeClient().rpc("vote_poll", { p_poll: pollId, p_option: option, p_voter: voter });
  if (error) {
    console.error("[voto]", error.message);
    return { ok: false, error: "No se pudo registrar el voto. Intente de nuevo." };
  }
  return { ok: true };
}

// B-02: visitas contadas desde el servidor, una por visitante (IP + navegador) por publicación y día.
export async function trackView(postId: string): Promise<void> {
  if (!UUID_RE.test(postId)) return;
  const visitor = await visitorHash();
  const db = writeClient();
  const { error } = await db.rpc("register_view_once", { p_post: postId, p_visitor: visitor });
  if (!error) return;
  if (missingFn(error)) {
    // Antes de la migración: comportamiento anterior (sin deduplicar en la base).
    const { error: e2 } = await db.rpc("register_view", { p_post: postId });
    if (e2) console.error("[visitas]", e2.message);
    return;
  }
  console.error("[visitas]", error.message);
}
