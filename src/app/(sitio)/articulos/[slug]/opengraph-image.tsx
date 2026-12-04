import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { authorName, getPostBySlug } from "@/lib/data";
import { isProjectStorageUrl } from "@/lib/urls";

export const alt = "FDN Costa Rica";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

// Tarjeta para compartir en redes: foto de portada, título, categoría, autor y marca FDN.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  const [logo, fontBold, fontBlackItalic] = await Promise.all([
    readFile(join(process.cwd(), "assets/og-logo.jpg")),
    readFile(join(process.cwd(), "assets/archivo-800.woff")),
    readFile(join(process.cwd(), "assets/archivo-900-italic.woff")),
  ]);
  const logoSrc = `data:image/jpeg;base64,${logo.toString("base64")}`;

  // Solo se descargan portadas del Storage del proyecto (evita pedir URLs arbitrarias desde el servidor).
  const cover = post?.cover_url && isProjectStorageUrl(post.cover_url) ? post.cover_url : null;

  const title = post?.title ?? "FDN Costa Rica";
  const category = post?.category?.name ?? "Fútbol • Debate • Noticias";
  const author = post ? authorName(post) : "";
  const fontSize = title.length > 90 ? 50 : title.length > 60 ? 58 : 66;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0b0b0c" }}>
        {cover && (
           
          <img
            src={cover}
            alt=""
            width={1200}
            height={630}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background: cover
              ? "linear-gradient(180deg, rgba(11,11,12,0.15) 0%, rgba(11,11,12,0.55) 45%, rgba(11,11,12,0.95) 100%)"
              : "#0b0b0c",
          }}
        />
        {!cover && (
          <div
            style={{
              position: "absolute",
              top: -40,
              bottom: -40,
              right: -120,
              width: 360,
              background: "#d7121f",
              transform: "skewX(-14deg)",
              display: "flex",
            }}
          />
        )}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#d7121f", display: "flex" }} />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            padding: "48px 60px 56px",
            color: "white",
            fontFamily: "Archivo",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            { }
            <img src={logoSrc} alt="" width={84} height={84} style={{ borderRadius: 84 }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 38, fontWeight: 900, fontStyle: "italic" }}>
                FD<span style={{ color: "#d7121f" }}>N</span>&nbsp;Costa Rica
              </div>
              <div style={{ display: "flex", fontSize: 18, letterSpacing: 4, opacity: 0.75 }}>
                FÚTBOL • DEBATE • NOTICIAS
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                background: "#d7121f",
                padding: "6px 16px",
                fontSize: 22,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {category}
            </div>
            <div style={{ display: "flex", fontSize, fontWeight: 800, lineHeight: 1.08, maxWidth: cover ? 1080 : 900 }}>{title}</div>
            {author && <div style={{ display: "flex", fontSize: 24, opacity: 0.85 }}>Por {author}</div>}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: fontBold, weight: 800, style: "normal" },
        { name: "Archivo", data: fontBlackItalic, weight: 900, style: "italic" },
      ],
    },
  );
}
