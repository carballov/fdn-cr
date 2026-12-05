"use server";
import { publicClient } from "@/lib/supabase/public";
import { allow } from "@/lib/ratelimit";
import { clientInfo } from "@/lib/request-info";

export type CommentState = { ok?: boolean; error?: string; fields?: { name: string; email: string; body: string } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// M-9: guarda un comentario como pendiente. Usa la llave pública (anon): la base obliga a que entre
// sin aprobar y aplica el límite anti-abuso (3 por correo y nota cada 10 minutos).
export async function submitComment(_prev: CommentState, formData: FormData): Promise<CommentState> {
  const postId = String(formData.get("post_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const body = String(formData.get("body") ?? "").trim();
  const fields = { name, email, body };

  // Campo trampa: los bots lo llenan, las personas no lo ven.
  if (formData.get("website")) return { ok: true };

  if (!UUID.test(postId)) return { error: "No se pudo identificar la publicación.", fields };
  if (name.length < 2 || name.length > 60) return { error: "El nombre debe tener entre 2 y 60 caracteres.", fields };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { error: "Revise el correo electrónico.", fields };
  if (body.length < 10 || body.length > 1000) return { error: "El comentario debe tener entre 10 y 1000 caracteres.", fields };

  const { ip } = await clientInfo();
  if (!(await allow("comment", ip))) {
    return { error: "Demasiados comentarios desde esta conexión. Intente de nuevo en un rato.", fields };
  }

  const { error } = await publicClient().from("comments").insert({ post_id: postId, author_name: name, author_email: email, body });
  if (error) {
    if (error.hint === "rate_limit" || error.message.includes("demasiados")) {
      return { error: "Ya envió varios comentarios en esta nota. Espere unos minutos e intente de nuevo.", fields };
    }
    console.error("[comentarios]", error.message);
    return { error: "No se pudo enviar el comentario. Intente de nuevo en unos minutos.", fields };
  }
  return { ok: true };
}
