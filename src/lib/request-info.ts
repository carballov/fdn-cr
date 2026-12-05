import "server-only";
import { headers } from "next/headers";

// IP del visitante según Vercel (x-forwarded-for la pone la plataforma; el primer valor es el cliente).
export async function clientInfo(): Promise<{ ip: string; ua: string }> {
  const h = await headers();
  const forwarded = h.get("x-vercel-forwarded-for") ?? h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "desconocida";
  const ua = (h.get("user-agent") ?? "").slice(0, 300);
  return { ip, ua };
}
