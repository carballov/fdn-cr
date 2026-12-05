import "server-only";
import nodemailer from "nodemailer";
import { site } from "./site";

// Envío de correo del sitio.
// Preferido: API de Resend (RESEND_API_KEY + NEWSLETTER_FROM, p. ej. "FDN Costa Rica <boletin@dominio>").
// Respaldo: Gmail con nodemailer (GMAIL_USER + GMAIL_APP_PASSWORD), como antes de este cambio.

export type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

export const resendReady = () => Boolean(process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM);
export const gmailReady = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
export const mailReady = () => resendReady() || gmailReady();
export const mailProvider = (): "resend" | "gmail" | null => (resendReady() ? "resend" : gmailReady() ? "gmail" : null);

/** Destinatario de los envíos de prueba del panel. */
export function testRecipient(): string | null {
  const explicit = process.env.NEWSLETTER_TEST_TO || process.env.GMAIL_USER;
  if (explicit) return explicit;
  const m = /<([^>]+)>/.exec(process.env.NEWSLETTER_FROM ?? "");
  return m?.[1] ?? process.env.NEWSLETTER_FROM ?? null;
}

let warned = false;
function warnFallback() {
  if (warned) return;
  warned = true;
  console.warn("[correo] Faltan RESEND_API_KEY / NEWSLETTER_FROM: se usa Gmail (nodemailer). Recomendado configurar Resend.");
}

async function resendFetch(path: string, body: unknown) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

const toResend = (m: Mail) => ({ from: process.env.NEWSLETTER_FROM, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers: m.headers });

function gmailTransport(pool = false) {
  return nodemailer.createTransport({
    service: "gmail",
    pool,
    maxConnections: pool ? 3 : undefined,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
}

const gmailFrom = () => `"${site.name}" <${process.env.GMAIL_USER}>`;

/** Envía un correo individual. Lanza error si no hay proveedor o si el proveedor lo rechaza. */
export async function sendOne(mail: Mail): Promise<void> {
  if (resendReady()) return resendFetch("/emails", toResend(mail));
  if (!gmailReady()) throw new Error("Correo sin configurar");
  warnFallback();
  await gmailTransport().sendMail({ from: gmailFrom(), ...mail });
}

/** Envía un correo por destinatario. Devuelve cuántos salieron y cuántos fallaron. */
export async function sendMany(mails: Mail[]): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;
  if (resendReady()) {
    // La API por lotes admite hasta 100 correos por llamada.
    for (let i = 0; i < mails.length; i += 100) {
      const chunk = mails.slice(i, i + 100);
      try {
        await resendFetch("/emails/batch", chunk.map(toResend));
        sent += chunk.length;
      } catch (e) {
        console.error("[correo] lote rechazado:", e);
        failed += chunk.length;
      }
    }
    return { sent, failed };
  }
  if (!gmailReady()) throw new Error("Correo sin configurar");
  warnFallback();
  const transport = gmailTransport(true);
  try {
    for (const m of mails) {
      try {
        await transport.sendMail({ from: gmailFrom(), ...m });
        sent++;
      } catch (e) {
        console.error("[correo] envío rechazado:", e);
        failed++;
      }
    }
  } finally {
    transport.close();
  }
  return { sent, failed };
}
