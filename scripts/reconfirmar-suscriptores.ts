/**
 * Envío ÚNICO del correo de reconfirmación a los suscriptores que existían antes de la
 * doble confirmación (migraciones 20261205010000 y 20261205010500).
 *
 *   Prueba (un solo correo, enlaces de ejemplo):  TEST_TO=su@correo.com npx tsx scripts/reconfirmar-suscriptores.ts
 *   Envío real (una sola vez):                     npx tsx scripts/reconfirmar-suscriptores.ts
 *
 * Solo LEE la tabla subscribers; no modifica ningún dato. Instrucciones: scripts/COMO-RECONFIRMAR.md
 * No importa nada de src/lib (que usa "server-only" y alias "@/"): duplica lo mínimo.
 */
import { readFileSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

const SITE_URL = "https://fdn-cr.vercel.app";
const TEMPLATE_PATH = resolve(process.cwd(), "src/email/reconfirmacion.html");
const DEFAULT_SUBJECT = "FDN Costa Rica: confirma que sigues queriéndonos recibir";
const PAUSE_MS = 500;
const PAGE = 1000;
// Token de ejemplo para el modo de prueba: los enlaces abren las páginas reales pero no afectan a nadie.
const SAMPLE_TOKEN = "00000000-0000-0000-0000-000000000000";

type Subscriber = { email: string; confirm_token: string; unsubscribe_token: string };
type Mail = { to: string; subject: string; html: string; text: string; headers: Record<string, string>; idempotencyKey: string };

// Node ≥ 20.12 puede cargar .env.local sin paquetes extra.
function loadEnvLocal() {
  const file = resolve(process.cwd(), ".env.local");
  const proc = process as NodeJS.Process & { loadEnvFile?: (path: string) => void };
  if (existsSync(file) && typeof proc.loadEnvFile === "function") proc.loadEnvFile(file);
}

const mask = (email: string) => `${email.slice(0, 3)}***`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const confirmUrl = (token: string) => `${SITE_URL}/boletin/confirmar?token=${encodeURIComponent(token)}`;
const unsubscribeUrl = (token: string) => `${SITE_URL}/boletin/baja?token=${encodeURIComponent(token)}`;
// Gmail/Outlook hacen POST a la dirección de List-Unsubscribe (RFC 8058); la página /boletin/baja
// solo muestra un botón, así que la cabecera apunta a la ruta que procesa el POST (y que redirige
// a la página si alguien la abre en el navegador).
const oneClickUrl = (token: string) => `${SITE_URL}/api/boletin/baja?token=${encodeURIComponent(token)}`;

function loadTemplate(): { html: string; subject: string } {
  let html = readFileSync(TEMPLATE_PATH, "utf8");
  for (const marker of ["{{CONFIRM_URL}}", "{{UNSUBSCRIBE_URL}}"]) {
    if (!html.includes(marker)) throw new Error(`La plantilla no contiene ${marker}.`);
  }
  const address = process.env.FDN_DIRECCION?.trim();
  if (address) html = html.replaceAll("&lt;Dirección FDN Costa Rica&gt;", escapeHtml(address));
  else console.warn("Aviso: FDN_DIRECCION no está definida; el pie mostrará el marcador <Dirección FDN Costa Rica>.");
  const subject = /<title>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() || DEFAULT_SUBJECT;
  return { html, subject };
}

function buildText(confirm: string, unsubscribe: string): string {
  const address = process.env.FDN_DIRECCION?.trim() || "<Dirección FDN Costa Rica>";
  return [
    "Hola:",
    "",
    "Usted está en la lista del boletín semanal de FDN Costa Rica (noticias del fútbol costarricense, Debate FDN y nuestros videos).",
    "Ahora pedimos una confirmación a todas las personas suscritas, por buenas prácticas y para cumplir con la Ley 8968.",
    "",
    "Para seguir recibiéndolo, abra este enlace:",
    confirm,
    "",
    "Si ya no lo desea, no tiene que hacer nada: sin su confirmación no le volveremos a escribir.",
    "",
    "FDN Costa Rica",
    address,
    `Darse de baja: ${unsubscribe}`,
  ].join("\n");
}

function buildMail(to: string, tpl: { html: string; subject: string }, confirmToken: string, unsubToken: string): Mail {
  const confirm = confirmUrl(confirmToken);
  const unsubscribe = unsubscribeUrl(unsubToken);
  return {
    to,
    subject: tpl.subject,
    html: tpl.html.replaceAll("{{CONFIRM_URL}}", confirm).replaceAll("{{UNSUBSCRIBE_URL}}", unsubscribe),
    text: buildText(confirm, unsubscribe),
    headers: {
      "List-Unsubscribe": `<${oneClickUrl(unsubToken)}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      "X-Entity-Ref-ID": randomUUID(),
    },
    // Si el script se repite por error en 24 h, Resend no vuelve a enviar el mismo correo.
    idempotencyKey: `reconfirmacion-${unsubToken}`,
  };
}

// ── Envío (Resend preferido; Gmail/nodemailer de respaldo, igual que src/lib/mailer.ts) ──
function makeSender(): { provider: string; send: (m: Mail) => Promise<void>; close: () => void } {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.NEWSLETTER_FROM;
  if (resendKey && from) {
    return {
      provider: "Resend",
      close: () => {},
      send: async (m) => {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json", "Idempotency-Key": m.idempotencyKey },
          body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers: m.headers }),
        });
        if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
      },
    };
  }
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("No hay proveedor de correo: defina RESEND_API_KEY y NEWSLETTER_FROM (recomendado) o GMAIL_USER y GMAIL_APP_PASSWORD.");
  }
  console.warn("Aviso: faltan RESEND_API_KEY / NEWSLETTER_FROM; se usa Gmail (límite aproximado de 500 correos por día).");
  const transport = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  return {
    provider: "Gmail",
    close: () => transport.close(),
    send: async (m) => {
      await transport.sendMail({ from: `"FDN Costa Rica" <${user}>`, to: m.to, subject: m.subject, html: m.html, text: m.text, headers: m.headers });
    },
  };
}

// ── Lectura de suscriptores sin confirmar (solo SELECT) ──
async function fetchPending(): Promise<Subscriber[]> {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("Falta SUPABASE_SECRET_KEY. Agréguela a .env.local (nunca la comparta en el chat).");
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL en .env.local.");
  const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

  const nowIso = new Date().toISOString();
  const all: Subscriber[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from("subscribers")
      .select("email, confirm_token, unsubscribe_token")
      .eq("confirmed", false)
      .not("confirm_token", "is", null)
      .gt("reconfirm_until", nowIso) // solo quienes tienen un enlace vigente (migración 20261205010500)
      .order("created_at", { ascending: true })
      .order("email", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      if (error.code === "42703") {
        throw new Error("Faltan columnas en la base: aplique las migraciones 20261205010000 y 20261205010500 antes de correr el script.");
      }
      throw new Error(`No se pudo leer la tabla subscribers: ${error.message}`);
    }
    all.push(...((data ?? []) as Subscriber[]));
    if (!data || data.length < PAGE) break;
  }
  return all;
}

async function main() {
  loadEnvLocal();
  const testTo = process.env.TEST_TO?.trim();
  const tpl = loadTemplate();
  const pending = await fetchPending();
  const sender = makeSender();

  console.log(`Proveedor de correo: ${sender.provider}`);
  console.log(`Suscriptores sin confirmar con enlace vigente: ${pending.length}`);

  if (testTo) {
    // Modo de prueba: un solo correo a TEST_TO con enlaces de ejemplo (no confirma ni da de baja a nadie real).
    console.log(`MODO DE PRUEBA: se envía un único correo a ${mask(testTo)}. No se escribe a ningún suscriptor.`);
    try {
      await sender.send(buildMail(testTo, tpl, SAMPLE_TOKEN, SAMPLE_TOKEN));
      console.log("Correo de prueba enviado. Revise la bandeja de entrada (y la de spam).");
    } catch (e) {
      console.error("Falló el correo de prueba:", e instanceof Error ? e.message : e);
      process.exitCode = 1;
    } finally {
      sender.close();
    }
    return;
  }

  if (pending.length === 0) {
    console.log("No hay a quién escribir. Fin.");
    sender.close();
    return;
  }
  if (sender.provider === "Resend" && pending.length > 100) {
    console.warn("Aviso: el plan gratuito de Resend permite 100 correos por día; los que pasen de ese límite fallarán.");
  }

  let sent = 0;
  const failed: string[] = [];
  try {
    for (let i = 0; i < pending.length; i++) {
      const s = pending[i];
      try {
        await sender.send(buildMail(s.email, tpl, s.confirm_token, s.unsubscribe_token));
        sent++;
        console.log(`[${i + 1}/${pending.length}] enviado a ${mask(s.email)}`);
      } catch (e) {
        failed.push(s.email);
        console.error(`[${i + 1}/${pending.length}] FALLÓ ${mask(s.email)}:`, e instanceof Error ? e.message : e);
      }
      if (i < pending.length - 1) await sleep(PAUSE_MS);
    }
  } finally {
    sender.close();
  }

  console.log("\n──── Resumen ────");
  console.log(`Sin confirmar: ${pending.length}`);
  console.log(`Enviados:      ${sent}`);
  console.log(`Fallidos:      ${failed.length}`);
  if (failed.length) console.log(`Correos que fallaron: ${failed.map(mask).join(", ")}`);
  if (failed.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error("Error:", e instanceof Error ? e.message : e);
  process.exit(1);
});
