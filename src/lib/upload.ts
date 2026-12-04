"use client";
import imageCompression from "browser-image-compression";
import { createClient } from "@supabase/supabase-js";
import { signUpload } from "@/app/admin/actions";

// Cliente sin sesión: la autorización viene del token de la URL firmada (B-07),
// así las cookies de sesión pueden ser HttpOnly.
function storage() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  }).storage.from("media");
}

async function put(file: Blob, folder: string, ext: string, what: string): Promise<string> {
  const signed = await signUpload(folder, ext, file.type);
  if (!signed.token || !signed.path || !signed.publicUrl) throw new Error(signed.error ?? `No se pudo subir ${what}. Intente de nuevo.`);
  const { error } = await storage().uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) {
    console.error(`[subida ${what}]`, error);
    throw new Error(`No se pudo subir ${what}. Intente de nuevo.`);
  }
  return signed.publicUrl;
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
  return put(compressed, folder, ext, "la imagen");
}

export async function uploadVideo(file: File, onProgress?: (msg: string) => void): Promise<string> {
  if (!file.type.startsWith("video/")) throw new Error("El archivo no es un video.");
  if (file.size > 50 * 1024 * 1024) throw new Error("El video pesa más de 50 MB. Súbalo a YouTube o TikTok y pegue el enlace.");
  onProgress?.("Subiendo video...");
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
  return put(file, "videos", ext, "el video");
}
