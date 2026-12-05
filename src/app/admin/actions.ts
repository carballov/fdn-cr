"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/server";
import { cleanHtml } from "@/lib/sanitize";
import { crLocalToIso, slugify } from "@/lib/format";
import { detectPlatform } from "@/lib/embed";
import { cleanImageUrl, isProjectStorageUrl } from "@/lib/urls";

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

// Registra el detalle técnico en el servidor y devuelve un mensaje genérico (I-02).
function dbFail(where: string, error: { message?: string; code?: string } | unknown, msg = "No se pudo guardar. Intente de nuevo; si sigue fallando, avise al equipo técnico.") {
  console.error(`[admin] ${where}:`, error);
  return { error: msg };
}

export type SaveState = { ok?: boolean; error?: string; message?: string; id?: string; at?: number };

// ---------- Publicaciones ----------

export async function savePost(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const intent = String(formData.get("intent") ?? "draft"); // draft | publish | unpublish | autosave
  const author_id = String(formData.get("author_id") ?? "") || null;
  const kindRaw = String(formData.get("kind") ?? "noticia");
  const kind = ["noticia", "analisis", "opinion", "entrevista", "cronica"].includes(kindRaw) ? kindRaw : "noticia";
  const correction = String(formData.get("correction") ?? "").trim().slice(0, 1000);
  const stadium_id = String(formData.get("stadium_id") ?? "") || null;
  const live_open = formData.get("live_open") === "on";
  const tagIds = formData.getAll("tag_ids").map(String).filter((x) => /^[0-9a-f-]{36}$/.test(x));
  const pollQuestion = String(formData.get("poll_question") ?? "").trim().slice(0, 200);
  const pollOptions = [0, 1, 2, 3]
    .map((i) => String(formData.get(`poll_option_${i}`) ?? "").trim().slice(0, 120))
    .filter(Boolean);
  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const body_html = cleanHtml(String(formData.get("body_html") ?? ""));
  const cover_url = cleanImageUrl(String(formData.get("cover_url") ?? ""));
  if (cover_url === "invalid") return { error: "La imagen principal debe subirse desde el panel." };
  const cover_alt = String(formData.get("cover_alt") ?? "").trim();
  const cover_credit = String(formData.get("cover_credit") ?? "").trim();
  const category_id = String(formData.get("category_id") ?? "") || null;
  const featured = formData.get("featured") === "on";
  const publishedLocal = String(formData.get("published_at") ?? "").trim();
  let slug = slugify(String(formData.get("slug") ?? "") || title);

  if (!title) return intent === "autosave" ? {} : { error: "El título es obligatorio." };
  if (title.length > 200) return { error: "El título no puede pasar de 200 caracteres." };
  if (excerpt.length > 400) return { error: "La bajada no puede pasar de 400 caracteres." };
  if (!slug) return { error: "El título necesita al menos una letra o número." };
  if (intent === "publish") {
    if (!excerpt) return { error: "Para publicar, escriba la bajada (resumen)." };
    if (body_html.replace(/<[^>]+>/g, "").trim().length < 20)
      return { error: "Para publicar, el cuerpo debe tener contenido." };
    if (cover_url && !cover_alt) return { error: "Describa la imagen principal (texto alternativo)." };
  }

  if (pollQuestion && pollOptions.length < 2) return intent === "autosave" ? {} : { error: "La encuesta necesita al menos 2 opciones." };

  let current: { status: string; correction: string } | null = null;
  if (id) {
    const { data: cur } = await supabase.from("posts").select("status, correction").eq("id", id).maybeSingle();
    current = cur;
    if (intent === "autosave" && cur?.status === "published") return {};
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
  if ((intent === "draft" || intent === "autosave") && publishedLocal) published_at = crLocalToIso(publishedLocal);

  // Nombre del autor (se guarda también como texto, por respaldo).
  let author: string | undefined;
  if (author_id) {
    const { data: a } = await supabase.from("authors").select("name").eq("id", author_id).maybeSingle();
    if (!a) return { error: "El autor elegido no existe." };
    author = a.name;
  }

  const row: Record<string, unknown> = {
    title, slug, excerpt, body_html, cover_url, cover_alt, cover_credit, category_id, featured, author_id,
    kind, correction, stadium_id, live_open,
  };
  // La fecha de la fe de erratas se marca cuando el texto cambia.
  if (correction !== (current?.correction ?? "")) row.correction_at = correction ? new Date().toISOString() : null;
  if (author) row.author = author;
  if (status) row.status = status;
  if (published_at !== undefined) row.published_at = published_at;

  let savedId = id;
  if (id) {
    const { error } = await supabase.from("posts").update(row).eq("id", id);
    if (error) return dbFail("savePost update", error);
  } else {
    const { data, error } = await supabase.from("posts").insert(row).select("id").single();
    if (error) return dbFail("savePost insert", error);
    savedId = data.id;
  }

  // Etiquetas
  if (savedId) {
    await supabase.from("post_tags").delete().eq("post_id", savedId);
    if (tagIds.length) await supabase.from("post_tags").insert(tagIds.map((tag_id) => ({ post_id: savedId, tag_id })));
  }

  // Encuesta de la publicación
  if (savedId) {
    if (pollQuestion) {
      const { data: existing } = await supabase.from("polls").select("id, question, options").eq("post_id", savedId).maybeSingle();
      if (!existing) {
        await supabase.from("polls").insert({ post_id: savedId, question: pollQuestion, options: pollOptions });
      } else if (existing.question !== pollQuestion || JSON.stringify(existing.options) !== JSON.stringify(pollOptions)) {
        await supabase.from("polls").update({ question: pollQuestion, options: pollOptions }).eq("id", existing.id);
      }
    } else {
      await supabase.from("polls").delete().eq("post_id", savedId);
    }
  }

  if (featured && savedId && intent === "publish") {
    await supabase.from("posts").update({ featured: false }).neq("id", savedId).eq("featured", true);
  }

  if (intent === "autosave") {
    // El autoguardado solo toca borradores: no revalida el sitio público ni redirige.
    return { ok: true, message: "Autoguardado", id: savedId ?? undefined, at: Date.now() };
  }

  revalidatePublic(slug);
  revalidatePath("/admin");
  if (author_id) revalidatePath("/autor/[slug]", "page");
  revalidatePath("/tema/[slug]", "page");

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
  if (error) return dbFail("createCategory", error, "No se pudo crear la categoría.");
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
  if (!/^https:\/\//.test(url)) return { error: "El enlace debe empezar con https://" };
  if (uploaded && !isProjectStorageUrl(url)) return { error: "El video subido no es válido. Súbalo de nuevo desde el panel." };
  const platform = uploaded ? "upload" : detectPlatform(url);
  if (!platform) return { error: "El enlace debe ser de YouTube, TikTok o Instagram." };

  const row = {
    title, description, url, platform, status,
    author_id: String(formData.get("author_id") ?? "") || null,
    stadium_id: String(formData.get("stadium_id") ?? "") || null,
    published_at: publishedLocal ? crLocalToIso(publishedLocal) : new Date().toISOString(),
  };

  const vTagIds = formData.getAll("tag_ids").map(String).filter((x) => /^[0-9a-f-]{36}$/.test(x));
  let videoId = id;
  if (id) {
    const { error } = await supabase.from("videos").update(row).eq("id", id);
    if (error) return dbFail("saveVideo update", error);
  } else {
    const { data, error } = await supabase.from("videos").insert(row).select("id").single();
    if (error) return dbFail("saveVideo insert", error);
    videoId = data.id;
  }
  if (videoId) {
    await supabase.from("video_tags").delete().eq("video_id", videoId);
    if (vTagIds.length) await supabase.from("video_tags").insert(vTagIds.map((tag_id) => ({ video_id: videoId, tag_id })));
  }
  revalidatePublic();
  revalidatePath("/estadios");
  revalidatePath("/estadios/[slug]", "page");
  revalidatePath("/tema/[slug]", "page");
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

// ---------- Equipo (autores) ----------

export async function saveAuthor(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const photo_url = cleanImageUrl(String(formData.get("photo_url") ?? ""));
  if (photo_url === "invalid") return { error: "La foto debe subirse desde el panel." };
  const instagram = String(formData.get("instagram") ?? "").trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, "");
  const bio_draft = formData.get("bio_approved") !== "on";
  const active = formData.get("active") === "on";
  const sort_order = Number(formData.get("sort_order") ?? 0) || 0;

  if (!name) return { error: "El nombre es obligatorio." };
  if (bio.length > 2000) return { error: "La bio no puede pasar de 2000 caracteres." };
  if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) return { error: "Usuario de Instagram inválido." };

  const row = { name, role, bio, photo_url, instagram, bio_draft, active, sort_order };
  if (id) {
    const { error } = await supabase.from("authors").update(row).eq("id", id);
    if (error) return dbFail("saveAuthor update", error);
    // Mantiene el nombre de texto de sus publicaciones al día.
    await supabase.from("posts").update({ author: name }).eq("author_id", id);
  } else {
    let slug = slugify(name);
    const { data: clash } = await supabase.from("authors").select("id").eq("slug", slug).maybeSingle();
    if (clash) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await supabase.from("authors").insert({ ...row, slug });
    if (error) return dbFail("saveAuthor insert", error);
  }
  revalidatePath("/sobre");
  revalidatePath("/contacto");
  revalidatePath("/autor/[slug]", "page");
  revalidatePublic();
  revalidatePath("/admin/equipo");
  if (!id) redirect(`/admin/equipo?ok=${encodeURIComponent("Persona agregada.")}`);
  return { ok: true, message: "Cambios guardados.", at: Date.now() };
}

// ---------- Etiquetas ----------

export async function saveTag(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const kindRaw = String(formData.get("kind") ?? "tema");
  const kind = ["equipo", "jugador", "tema"].includes(kindRaw) ? kindRaw : "tema";
  const keywords = String(formData.get("keywords") ?? "")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 15);
  const slug = slugify(name);
  if (!name || !slug) return { error: "Escriba un nombre." };
  const { error } = await supabase.from("tags").insert({ name, slug, kind, keywords: keywords.length ? keywords : [name.toLowerCase()] });
  if (error) return { error: error.code === "23505" ? "Ya existe una etiqueta con ese nombre." : dbFail("saveTag", error, "No se pudo crear la etiqueta.").error };
  revalidatePath("/admin/etiquetas");
  revalidatePath("/equipos");
  return { ok: true, message: `Etiqueta "${name}" creada.`, at: Date.now() };
}

// ---------- En vivo ----------

export async function addLiveEntry(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const post_id = String(formData.get("post_id") ?? "");
  const minute = String(formData.get("minute") ?? "").trim().slice(0, 10);
  const text = String(formData.get("text") ?? "").trim();
  const highlight = formData.get("highlight") === "on";
  if (!/^[0-9a-f-]{36}$/.test(post_id)) return { error: "Publicación inválida." };
  if (!text) return { error: "Escriba lo que pasó." };
  if (text.length > 1000) return { error: "Máximo 1000 caracteres." };
  const { error } = await supabase.from("live_entries").insert({ post_id, minute, text, highlight });
  if (error) return dbFail("addLiveEntry", error, "No se pudo publicar la entrada.");
  revalidatePath(`/admin/envivo/${post_id}`);
  return { ok: true, message: "Publicado.", at: Date.now() };
}

export async function deleteLiveEntry(id: string, postId: string) {
  const supabase = await requireAdmin();
  await supabase.from("live_entries").delete().eq("id", id);
  revalidatePath(`/admin/envivo/${postId}`);
}

export async function setLiveOpen(postId: string, open: boolean) {
  const supabase = await requireAdmin();
  await supabase.from("posts").update({ live_open: open }).eq("id", postId);
  const { data } = await supabase.from("posts").select("slug").eq("id", postId).maybeSingle();
  revalidatePublic(data?.slug);
  revalidatePath(`/admin/envivo/${postId}`);
}

// ---------- Boletín ----------

export async function sendNewsletter(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await requireAdmin();
  const { buildNewsletter, personalize, unsubscribeHeaders, UNSUB_PLACEHOLDER } = await import("@/lib/newsletter");
  const { mailReady, sendOne, sendMany, testRecipient } = await import("@/lib/mailer");
  if (!mailReady()) return { error: "Falta configurar el envío de correo (Resend o Gmail; ver instrucciones)." };
  const test = formData.get("mode") === "prueba";
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const [{ data: posts }, { data: videos }] = await Promise.all([
    supabase
      .from("posts")
      .select("id, slug, title, excerpt, author, published_at, writer:authors(name)")
      .eq("status", "published")
      .gte("published_at", since)
      .order("published_at", { ascending: false }),
    supabase.from("videos").select("id, title, url, published_at").eq("status", "published").gte("published_at", since).order("published_at", { ascending: false }).limit(10),
  ]);
  if (!posts?.length && !videos?.length) return { error: "No hay notas ni videos de los últimos 7 días para enviar." };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mail = buildNewsletter((posts ?? []) as any, (videos ?? []) as any);
  try {
    if (test) {
      const to = testRecipient();
      if (!to) return { error: "No hay correo de prueba configurado (NEWSLETTER_TEST_TO)." };
      const sample = { subject: `[PRUEBA] ${mail.subject}`, html: mail.html.split(UNSUB_PLACEHOLDER).join("#"), text: mail.text.split(UNSUB_PLACEHOLDER).join("(enlace personal de baja)") };
      await sendOne({ to, ...sample });
      return { ok: true, message: `Prueba enviada a ${to}.`, at: Date.now() };
    }
    // Solo suscriptores confirmados (M-03), un correo por persona con su enlace de baja (I-07).
    const { data: subs, error } = await supabase.from("subscribers").select("email, unsubscribe_token").eq("confirmed", true).limit(5000);
    if (error?.code === "42703") return { error: "Falta aplicar la migración del boletín con confirmación (20261205010000). Vea docs/SEGURIDAD.md." };
    if (error) return dbFail("sendNewsletter/subscribers", error, "No se pudo leer la lista de suscriptores.");
    if (!subs?.length) return { error: "Todavía no hay suscriptores confirmados." };
    const { sent, failed } = await sendMany(
      subs.map((s) => ({ to: s.email, ...personalize(mail, s.unsubscribe_token), headers: unsubscribeHeaders(s.unsubscribe_token) })),
    );
    if (!sent) return { error: "El correo rechazó el envío. Revise la configuración del boletín o intente más tarde." };
    return { ok: true, message: `Boletín enviado a ${sent} suscriptores${failed ? ` (${failed} fallaron; ver registros)` : ""}.`, at: Date.now() };
  } catch (e) {
    return dbFail("sendNewsletter", e, "El correo rechazó el envío. Revise la configuración del boletín o intente más tarde.");
  }
}

// ---------- Comentarios (M-9) ----------

export async function approveComment(id: string) {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("comments").update({ approved: true }).eq("id", id).select("post:posts(slug)").maybeSingle();
  const post = (data as { post: { slug: string } | null } | null)?.post;
  if (post?.slug) revalidatePath(`/articulos/${post.slug}`);
  revalidatePath("/admin/comentarios");
}

export async function rejectComment(id: string) {
  const supabase = await requireAdmin();
  await supabase.from("comments").delete().eq("id", id);
  revalidatePath("/admin/comentarios");
}

// ---------- Subidas (B-07) ----------
// El servidor (con la sesión del admin) crea una URL firmada de un solo uso; el navegador sube
// el archivo con ella sin necesitar la cookie de sesión.
const UPLOAD_FOLDERS = new Set(["posts", "equipo", "videos"]);
const UPLOAD_EXT: Record<string, RegExp> = {
  webp: /^image\/webp$/,
  gif: /^image\/gif$/,
  jpg: /^image\/jpeg$/,
  png: /^image\/png$/,
  mp4: /^video\/mp4$/,
  mov: /^video\/quicktime$/,
  webm: /^video\/webm$/,
  m4v: /^video\/(x-m4v|mp4)$/,
};

export type SignedUpload = { path?: string; token?: string; publicUrl?: string; error?: string };

export async function signUpload(folder: string, ext: string, contentType: string): Promise<SignedUpload> {
  const supabase = await requireAdmin();
  const e = ext.toLowerCase();
  if (!UPLOAD_FOLDERS.has(folder) || !UPLOAD_EXT[e]?.test(contentType)) return { error: "Tipo de archivo no permitido." };
  const d = new Date();
  const path = `${folder}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${e}`;
  const { data, error } = await supabase.storage.from("media").createSignedUploadUrl(path);
  if (error || !data) return dbFail("signUpload", error, "No se pudo preparar la subida. Intente de nuevo.");
  return { path: data.path, token: data.token, publicUrl: supabase.storage.from("media").getPublicUrl(data.path).data.publicUrl };
}
