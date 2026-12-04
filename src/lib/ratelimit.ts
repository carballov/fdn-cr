import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Límites por acción (M-02, B-01, B-02). Si faltan UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
// o Redis no responde, NO se bloquea a nadie (fail-open) y queda un aviso en los registros.
const RULES = {
  login: Ratelimit.slidingWindow(10, "15 m"), // por IP
  loginEmail: Ratelimit.slidingWindow(5, "15 m"), // por cuenta
  reset: Ratelimit.slidingWindow(3, "1 h"),
  contact: Ratelimit.slidingWindow(5, "1 h"),
  newsletter: Ratelimit.slidingWindow(5, "1 h"),
  vote: Ratelimit.slidingWindow(30, "1 h"),
  comment: Ratelimit.slidingWindow(10, "1 h"), // por IP (M-9)
  mfa: Ratelimit.slidingWindow(10, "15 m"), // por usuario
} as const;

export type Bucket = keyof typeof RULES;

let redis: Redis | null | undefined;
const limiters = new Map<Bucket, Ratelimit>();
let warned = false;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  return redis;
}

/** Devuelve true si la acción puede seguir. */
export async function allow(bucket: Bucket, key: string): Promise<boolean> {
  const r = getRedis();
  if (!r) {
    if (!warned) {
      console.warn("[limite] Sin UPSTASH_REDIS_REST_URL/TOKEN: límites de uso desactivados.");
      warned = true;
    }
    return true;
  }
  let limiter = limiters.get(bucket);
  if (!limiter) {
    // timeout: si Redis tarda más de 1,5 s se deja pasar la solicitud.
    limiter = new Ratelimit({ redis: r, limiter: RULES[bucket], prefix: `fdn:rl:${bucket}`, timeout: 1500, analytics: false });
    limiters.set(bucket, limiter);
  }
  try {
    const { success } = await limiter.limit(key);
    return success;
  } catch (e) {
    console.error("[limite] Redis falló, se deja pasar:", e);
    return true;
  }
}

export const TOO_MANY = "Demasiados intentos. Espere unos minutos e intente de nuevo.";
