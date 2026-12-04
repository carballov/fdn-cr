import nodemailer from "nodemailer";
import { authorName, type Post, type Video } from "./data";
import { formatDate } from "./format";
import { site } from "./site";

export const mailReady = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildNewsletter(posts: Post[], videos: Video[]) {
  const subject = `FDN Costa Rica | Lo mejor de la semana (${formatDate(new Date().toISOString())})`;
  const postHtml = posts
    .map(
      (p) => `<tr><td style="padding:12px 0;border-bottom:1px solid #eee">
<a href="${site.url}/articulos/${p.slug}" style="color:#0b0b0c;font-size:18px;font-weight:800;text-decoration:none">${esc(p.title)}</a>
<p style="margin:6px 0 0;color:#444;font-size:14px">${esc(p.excerpt)}</p>
<p style="margin:6px 0 0;color:#888;font-size:12px">Por ${esc(authorName(p))} · ${formatDate(p.published_at)}</p></td></tr>`,
    )
    .join("");
  const videoHtml = videos
    .map(
      (v) => `<li style="margin:6px 0"><a href="${esc(v.url)}" style="color:#d7121f;font-weight:700">${esc(v.title)}</a> <span style="color:#888;font-size:12px">· ${formatDate(v.published_at)}</span></li>`,
    )
    .join("");
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f6f5f2;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td style="background:#0b0b0c;padding:20px 24px;border-bottom:4px solid #d7121f">
<span style="color:#fff;font-size:24px;font-weight:900;font-style:italic">FD<span style="color:#d7121f">N</span> Costa Rica</span><br>
<span style="color:#bbb;font-size:12px;letter-spacing:2px">FÚTBOL • DEBATE • NOTICIAS</span></td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 8px;font-size:22px">Lo mejor de la semana</h1>
${posts.length ? `<table role="presentation" width="100%">${postHtml}</table>` : ""}
${videos.length ? `<h2 style="font-size:18px;margin:24px 0 8px">Videos</h2><ul style="padding-left:18px">${videoHtml}</ul>` : ""}
<p style="margin:24px 0 0"><a href="${site.url}" style="background:#d7121f;color:#fff;padding:12px 18px;text-decoration:none;font-weight:700;border-radius:6px">Ir a FDN</a></p>
</td></tr>
<tr><td style="padding:16px 24px;background:#f6f5f2;color:#888;font-size:12px">
Recibe este correo porque se suscribió en ${site.url.replace(/^https?:\/\//, "")}. <a href="${site.url}/boletin/baja" style="color:#888">Darse de baja</a>.
</td></tr></table></td></tr></table></body></html>`;
  const text = [
    "FDN Costa Rica — Lo mejor de la semana",
    "",
    ...posts.map((p) => `• ${p.title}\n  ${site.url}/articulos/${p.slug}`),
    ...(videos.length ? ["", "Videos:", ...videos.map((v) => `• ${v.title}\n  ${v.url}`)] : []),
    "",
    `Darse de baja: ${site.url}/boletin/baja`,
  ].join("\n");
  return { subject, html, text };
}

export async function sendMail(opts: { bcc: string[]; to?: string; subject: string; html: string; text: string }) {
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  await transport.sendMail({
    from: `"${site.name}" <${process.env.GMAIL_USER}>`,
    to: opts.to ?? process.env.GMAIL_USER,
    bcc: opts.bcc,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
    headers: { "List-Unsubscribe": `<${site.url}/boletin/baja>` },
  });
}
