"use client";
import imageCompression from "browser-image-compression";
import { browserClient } from "./supabase/browser";

function path(folder: string, ext: string) {
  const d = new Date();
  const ym = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  return `${folder}/${ym}/${crypto.randomUUID()}.${ext}`;
}

// Comprime la foto en el celular antes de subirla (más rápido y liviano).
export async function uploadImage(file: File, folder = "posts"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("El archivo no es una imagen.");
  const compressed =
    file.type === "image/gif"
      ? file
      : await imageCompression(file, {
          maxSizeMB: 0.6,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: "image/webp",
          initialQuality: 0.82,
        });
  const ext = compressed.type === "image/gif" ? "gif" : "webp";
  const supabase = browserClient();
  const p = path(folder, ext);
  const { error } = await supabase.storage
    .from("media")
    .upload(p, compressed, { contentType: compressed.type, cacheControl: "31536000", upsert: false });
  if (error) {
    console.error("[subida imagen]", error);
    throw new Error("No se pudo subir la imagen. Intente de nuevo.");
  }
  return supabase.storage.from("media").getPublicUrl(p).data.publicUrl;
}

export async function uploadVideo(file: File, onProgress?: (msg: string) => void): Promise<string> {
  if (!file.type.startsWith("video/")) throw new Error("El archivo no es un video.");
  if (file.size > 50 * 1024 * 1024) throw new Error("El video pesa más de 50 MB. Súbalo a YouTube o TikTok y pegue el enlace.");
  onProgress?.("Subiendo video…");
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
  const supabase = browserClient();
  const p = path("videos", ext);
  const { error } = await supabase.storage
    .from("media")
    .upload(p, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) {
    console.error("[subida video]", error);
    throw new Error("No se pudo subir el video. Intente de nuevo.");
  }
  return supabase.storage.from("media").getPublicUrl(p).data.publicUrl;
}
