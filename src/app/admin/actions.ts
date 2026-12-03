"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/server";
import { cleanHtml } from "@/lib/sanitize";
import { crLocalToIso, slugify } from "@/lib/format";
import { detectPlatform } from "@/lib/embed";

async function requireAdmin() {
  const ctx = await adminClient();
  if (!ctx) redirect("/admin/login");
  return ctx.supabase;
}

function revalidatePublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/articulos");
  revalidatePath("/categoria/[slug]", "page");
  revalidatePath("/videos");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/articulos/${slug}`);
}

export type SaveState = { ok?: boolean; error?: string; message?: string; id?: string; at?: number };

// ---------- Publicaciones ----------

export async function savePost(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const intent = String(formData.get("intent") ?? "draft"); // draft | publish | unpublish
  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const body_html = cleanHtml(String(formData.get("body_html") ?? ""));
  const cover_url = String(formData.get("cover_url") ?? "").trim() || null;
  const cover_alt = String(formData.get("cover_alt") ?? "").trim();
  const cover_credit = String(formData.get("cover_credit") ?? "").trim();
  const category_id = String(formData.get("category_id") ?? "") || null;
  const featured = formData.get("featured") === "on";
  const publishedLocal = String(formData.get("published_at") ?? "").trim();
  let slug = slugify(String(formData.get("slug") ?? "") || title);

  if (!title) return { error: "El título es obligatorio." };
  if (title.length > 200) return { error: "El título no puede pasar de 200 caracteres." };
  if (excerpt.length > 400) return { error: "La bajada no puede pasar de 400 caracteres." };
  if (!slug) return { error: "El título necesita al menos una letra o número." };
  if (intent === "publish") {
    if (!excerpt) return { error: "Para publicar, escriba la bajada (resumen)." };
    if (body_html.replace(/<[^>]+>/g, "").trim().length < 20)
      return { error: "Para publicar, el cuerpo debe tener contenido." };
    if (cover_url && !cover_alt) return { error: "Describa la imagen principal (texto alternativo)." };
  }

  // Asegura un slug único.
  const { data: clash } = await supabase.from("posts").select("id").eq("slug", slug).maybeSingle();
  if (clash && clash.id !== id) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  let status: "draft" | "published" | undefined;
  let published_at: string | null | undefined;
  if (intent === "publish") {
    status = "published";
    published_at = publishedLocal ? crLocalToIso(publishedLocal) : new Date().toISOString();
  } else if (intent === "unpublish") {
    status = "draft";
  } else if (!id) {
    status = "draft";
  }
  if (intent === "draft" && publishedLocal) published_at = crLocalToIso(publishedLocal);

  const row: Record<string, unknown> = {
    title, slug, excerpt, body_html, cover_url, cover_alt, cover_credit, category_id, featured,
  };
  if (status) row.status = status;
  if (published_at !== undefined) row.published_at = published_at;

  let savedId = id;
  if (id) {
    const { error } = await supabase.from("posts").update(row).eq("id", id);
    if (error) return { error: `No se pudo guardar: ${error.message}` };
  } else {
    const { data, error } = await supabase.from("posts").insert(row).select("id").single();
    if (error) return { error: `No se pudo guardar: ${error.message}` };
    savedId = data.id;
  }

  if (featured && savedId) {
    await supabase.from("posts").update({ featured: false }).neq("id", savedId).eq("featured", true);
  }

  revalidatePublic(slug);
  revalidatePath("/admin");

  const message =
    intent === "publish" ? "Publicado." : intent === "unpublish" ? "Retirado: ahora es borrador." : "Borrador guardado.";
  if (!id && savedId) redirect(`/admin/publicaciones/${savedId}?ok=${encodeURIComponent(message)}`);
  return { ok: true, message, id: savedId ?? undefined, at: Date.now() };
}

export async function deletePost(id: string) {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("posts").select("slug").eq("id", id).maybeSingle();
  await supabase.from("posts").delete().eq("id", id);
  revalidatePublic(data?.slug);
  redirect("/admin");
}

export async function createCategory(name: string): Promise<{ id?: string; name?: string; error?: string }> {
  const supabase = await requireAdmin();
  const clean = name.trim();
  const slug = slugify(clean);
  if (!clean || !slug) return { error: "Nombre inválido." };
  const { data: existing } = await supabase.from("categories").select("id, name").eq("slug", slug).maybeSingle();
  if (existing) return existing;
  const { data, error } = await supabase.from("categories").insert({ name: clean, slug }).select("id, name").single();
  if (error) return { error: error.message };
  revalidatePath("/articulos");
  return data;
}

// ---------- Videos ----------

export async function saveVideo(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const uploaded = formData.get("uploaded") === "1";
  const status = formData.get("status") === "draft" ? "draft" : "published";
  const publishedLocal = String(formData.get("published_at") ?? "").trim();

  if (!title) return { error: "El título es obligatorio." };
  if (!url) return { error: "Pegue un enlace o suba un archivo de video." };
  const platform = uploaded ? "upload" : detectPlatform(url);
  if (!platform) return { error: "El enlace debe ser de YouTube, TikTok o Instagram." };

  const row = {
    title, description, url, platform, status,
    published_at: publishedLocal ? crLocalToIso(publishedLocal) : new Date().toISOString(),
  };

  if (id) {
    const { error } = await supabase.from("videos").update(row).eq("id", id);
    if (error) return { error: `No se pudo guardar: ${error.message}` };
  } else {
    const { error } = await supabase.from("videos").insert(row);
    if (error) return { error: `No se pudo guardar: ${error.message}` };
  }
  revalidatePublic();
  revalidatePath("/admin/videos");
  if (id) return { ok: true, message: "Video actualizado.", at: Date.now() };
  redirect(`/admin/videos?ok=${encodeURIComponent("Video agregado.")}`);
}

export async function deleteVideo(id: string) {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("videos").select("url, platform").eq("id", id).maybeSingle();
  await supabase.from("videos").delete().eq("id", id);
  // Si el video estaba subido al storage, también se borra el archivo.
  if (data?.platform === "upload") {
    const marker = "/storage/v1/object/public/media/";
    const i = data.url.indexOf(marker);
    if (i >= 0) await supabase.storage.from("media").remove([data.url.slice(i + marker.length)]);
  }
  revalidatePublic();
  redirect(`/admin/videos?ok=${encodeURIComponent("Video eliminado.")}`);
}

// ---------- Mensajes ----------

export async function setMessageRead(id: string, read: boolean) {
  const supabase = await requireAdmin();
  await supabase.from("messages").update({ read }).eq("id", id);
  revalidatePath("/admin/mensajes");
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: string) {
  const supabase = await requireAdmin();
  await supabase.from("messages").delete().eq("id", id);
  revalidatePath("/admin/mensajes");
  revalidatePath("/admin", "layout");
}
