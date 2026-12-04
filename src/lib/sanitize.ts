import sanitizeHtml from "sanitize-html";
import { detectPlatform, toEmbed } from "./embed";

// Limpia el HTML del editor: solo etiquetas de formato y enlaces/imágenes seguros.
export function cleanHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s",
      "blockquote", "ul", "ol", "li", "a", "img", "figure", "figcaption", "hr", "code", "pre",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//.test(attribs.href || "");
        return {
          tagName,
          attribs: external
            ? { ...attribs, target: "_blank", rel: "noopener noreferrer" }
            : attribs,
        };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    },
    allowedSchemesAppliedToAttributes: ["href", "src"],
  });
}

export function htmlToText(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// 23. Un párrafo que solo contiene un enlace de YouTube, TikTok o Instagram se convierte en el video incrustado.
export function withEmbeds(html: string): string {
  return html.replace(/<p>\s*<a [^>]*href="([^"]+)"[^>]*>[^<]*<\/a>\s*<\/p>/g, (whole, rawHref: string) => {
    const href = rawHref.replace(/&amp;/g, "&");
    const platform = detectPlatform(href);
    const embed = platform ? toEmbed(platform, href) : null;
    if (!embed || embed.kind !== "iframe") return whole;
    const box = embed.vertical
      ? "position:relative;width:100%;max-width:340px;aspect-ratio:9/16;margin:1.5rem auto"
      : "position:relative;width:100%;aspect-ratio:16/9;margin:1.5rem 0";
    return `<div class="not-prose" style="${box}"><iframe src="${escAttr(embed.src)}" title="Video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:8px;background:#0b0b0c"></iframe></div>`;
  });
}
