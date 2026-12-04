import "server-only";
import { authorName, type Post, type Video } from "./data";
import { formatDate } from "./format";
import { site } from "./site";

export { mailReady, mailProvider } from "./mailer";

// Marca que se reemplaza por el enlace personal de baja de cada destinatario.
export const UNSUB_PLACEHOLDER = "__FDN_ENLACE_BAJA__";

/** Página de baja (con botón de confirmación) para un token personal. */
export const unsubscribePageUrl = (token: string) => `${site.url}/boletin/baja?token=${encodeURIComponent(token)}`;
/** Ruta de baja en un clic (RFC 8058) para clientes de correo que envían POST. */
export const unsubscribeOneClickUrl = (token: string) => `${site.url}/api/boletin/baja?token=${encodeURIComponent(token)}`;
export const confirmUrl = (token: string) => `${site.url}/boletin/confirmar?token=${encodeURIComponent(token)}`;

/** Cabeceras para que Gmail/Outlook muestren el botón "Cancelar suscripción". */
export const unsubscribeHeaders = (token: string): Record<string, string> => ({
  "List-Unsubscribe": `<${unsubscribeOneClickUrl(token)}>`,
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
});

/** Copia el boletín para un destinatario con su enlace de baja personal. */
export function personalize(mail: { subject: string; html: string; text: string }, token: string) {
  const url = unsubscribePageUrl(token);
  return { subject: mail.subject, html: mail.html.split(UNSUB_PLACEHOLDER).join(url), text: mail.text.split(UNSUB_PLACEHOLDER).join(url) };
}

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
Recibe este correo porque se suscribió en ${site.url.replace(/^https?:\/\//, "")}. <a href="${UNSUB_PLACEHOLDER}" style="color:#888">Darse de baja</a>.
</td></tr></table></td></tr></table></body></html>`;
  const text = [
    "FDN Costa Rica — Lo mejor de la semana",
    "",
    ...posts.map((p) => `• ${p.title}\n  ${site.url}/articulos/${p.slug}`),
    ...(videos.length ? ["", "Videos:", ...videos.map((v) => `• ${v.title}\n  ${v.url}`)] : []),
    "",
    `Darse de baja: ${UNSUB_PLACEHOLDER}`,
  ].join("\n");
  return { subject, html, text };
}

function shell(title: string, body: string) {
  return `<!doctype html><html lang="es"><body style="margin:0;background:#f6f5f2;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td style="background:#0b0b0c;padding:20px 24px;border-bottom:4px solid #d7121f">
<span style="color:#fff;font-size:24px;font-weight:900;font-style:italic">FD<span style="color:#d7121f">N</span> Costa Rica</span></td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 12px;font-size:22px">${esc(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${href}" style="background:#d7121f;color:#fff;padding:12px 18px;text-decoration:none;font-weight:700;border-radius:6px">${esc(label)}</a></p>`;

/** Correo con el enlace para confirmar la suscripción (doble confirmación). */
export function buildConfirmEmail(token: string) {
  const url = confirmUrl(token);
  const subject = "Confirme su suscripción al boletín de FDN Costa Rica";
  const html = shell(
    "Confirme su suscripción",
    `<p style="color:#444;font-size:15px">Recibimos una solicitud para enviar el boletín semanal de FDN a este correo. Para activarlo, toque el botón:</p>
${button(url, "Confirmar suscripción")}
<p style="color:#888;font-size:12px">Si usted no lo pidió, ignore este mensaje: no le enviaremos nada más. El enlace vence en 14 días.</p>`,
  );
  const text = `Confirme su suscripción al boletín de FDN Costa Rica:\n${url}\n\nSi usted no lo pidió, ignore este mensaje. El enlace vence en 14 días.`;
  return { subject, html, text };
}

/** Correo con el enlace personal de baja (cuando alguien la pide escribiendo su correo). */
export function buildUnsubscribeLinkEmail(token: string) {
  const url = unsubscribePageUrl(token);
  const subject = "Enlace para darse de baja del boletín de FDN";
  const html = shell(
    "Darse de baja",
    `<p style="color:#444;font-size:15px">Alguien pidió dar de baja este correo del boletín de FDN. Si fue usted, toque el botón:</p>
${button(url, "Darme de baja")}
<p style="color:#888;font-size:12px">Si no lo pidió, ignore este mensaje y seguirá recibiendo el boletín.</p>`,
  );
  const text = `Para darse de baja del boletín de FDN, abra este enlace:\n${url}\n\nSi no lo pidió, ignore este mensaje.`;
  return { subject, html, text };
}
