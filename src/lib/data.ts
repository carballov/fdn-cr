import { publicClient } from "./supabase/public";
import { readingMinutes } from "./format";

export type Category = { id: string; name: string; slug: string };

export type Kind = "noticia" | "analisis" | "opinion" | "entrevista" | "cronica" | "envivo";
export const KIND_LABEL: Record<Kind, string> = {
  noticia: "Noticia",
  analisis: "Análisis",
  opinion: "Opinión",
  entrevista: "Entrevista",
  cronica: "Crónica",
  envivo: "En vivo",
};

export type Tag = { id: string; slug: string; name: string; kind: "equipo" | "jugador" | "tema"; espn_name: string | null };
export type LiveEntry = { id: string; post_id: string; minute: string; text: string; highlight: boolean; created_at: string };

export type Stadium = {
  id: string;
  slug: string;
  name: string;
  city: string;
  club: string;
  photo_url: string | null;
  description: string;
};

export type Author = {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  bio_draft: boolean;
  photo_url: string | null;
  instagram: string;
  sort_order: number;
  active: boolean;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_url: string | null;
  cover_alt: string;
  cover_credit: string;
  author: string;
  category_id: string | null;
  body_html: string;
  status: "draft" | "published";
  featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author_id: string | null;
  kind: Kind;
  correction: string;
  correction_at: string | null;
  stadium_id: string | null;
  live_open?: boolean;
  /** Minutos de lectura calculados en el servidor para los listados (en los listados body_html llega vacío). */
  reading_minutes?: number;
  category?: Category | null;
  tags?: Pick<Tag, "slug" | "name" | "kind">[];
  writer?: Pick<Author, "id" | "slug" | "name" | "role" | "photo_url"> | null;
};

export const authorName = (p: Pick<Post, "author" | "writer">) => p.writer?.name ?? p.author;

export type Video = {
  id: string;
  title: string;
  description: string;
  platform: "youtube" | "tiktok" | "instagram" | "upload";
  url: string;
  status: "draft" | "published";
  published_at: string;
  created_at: string;
  author_id: string | null;
  stadium_id: string | null;
  tags?: Pick<Tag, "slug" | "name" | "kind">[];
};

const WRITER = "writer:authors(id, slug, name, role, photo_url)";
const CATEGORY = "category:categories(id, name, slug)";
const TAGS = "tags(slug, name, kind)";
const BASE_FIELDS = `id, slug, title, excerpt, cover_url, cover_alt, cover_credit, author, author_id, kind, live_open, category_id, stadium_id, status, featured, published_at, created_at, updated_at, ${CATEGORY}, ${WRITER}`;
const LIST_FIELDS = `${BASE_FIELDS}, body_html`;

// En los listados se pide body_html solo para calcular los minutos de lectura (M-4) y luego se
// descarta, para no enviar el texto completo de cada nota al navegador.
function toListPosts(rows: unknown): Post[] {
  return ((rows ?? []) as Post[]).map((p) =>
    typeof p.body_html === "string" ? { ...p, reading_minutes: readingMinutes(p.body_html), body_html: "" } : { ...p, body_html: "" },
  );
}

// Las páginas públicas nunca deben romperse si la base no responde:
// se registra el error y se devuelve una lista vacía.
function safe<T>(label: string, data: T | null, error: unknown, fallback: T): T {
  if (error) {
    console.error(`[datos] ${label}:`, (error as { message?: string }).message ?? error);
    return fallback;
  }
  return data ?? fallback;
}

export async function getRecentPosts(limit = 13): Promise<Post[]> {
  try {
    const { data, error } = await publicClient()
      .from("posts")
      .select(LIST_FIELDS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit);
    return safe("posts recientes", toListPosts(data), error, []);
  } catch (e) {
    return safe("posts recientes", null, e, []);
  }
}

/** Publicaciones por página en /articulos (M-12). */
export const ARTICLES_PAGE_SIZE = 12;

export async function getPosts(
  opts: {
    categoryId?: string;
    authorId?: string;
    stadiumId?: string;
    tagId?: string;
    excludeId?: string;
    limit?: number;
    /** Desde qué posición empezar (paginación de /articulos). */
    offset?: number;
    /** false = no calcula minutos de lectura (listas grandes: sitemap, prensa, portafolio, RSS). */
    withReading?: boolean;
    /** Incluye las etiquetas de cada nota (opcional; por defecto no, para no cambiar las demás consultas). */
    withTags?: boolean;
  } = {},
): Promise<Post[]> {
  try {
    const baseFields = opts.withReading === false ? BASE_FIELDS : LIST_FIELDS;
    const fields = opts.withTags ? `${baseFields}, ${TAGS}` : baseFields;
    let q = publicClient()
      .from("posts")
      .select(opts.tagId ? `${fields}, post_tags!inner(tag_id)` : fields)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .order("id", { ascending: false })
      .range(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 60) - 1);
    if (opts.categoryId) q = q.eq("category_id", opts.categoryId);
    if (opts.authorId) q = q.eq("author_id", opts.authorId);
    if (opts.stadiumId) q = q.eq("stadium_id", opts.stadiumId);
    if (opts.tagId) q = q.eq("post_tags.tag_id", opts.tagId);
    if (opts.excludeId) q = q.neq("id", opts.excludeId);
    const { data, error } = await q;
    return safe("posts", toListPosts(data), error, []);
  } catch (e) {
    return safe("posts", null, e, []);
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data, error } = await publicClient()
      .from("posts")
      .select(`*, ${CATEGORY}, ${WRITER}, ${TAGS}`)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    return safe("post", data as Post | null, error, null);
  } catch (e) {
    return safe("post", null, e, null);
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const { data, error } = await publicClient()
      .from("categories")
      .select("id, name, slug")
      .order("name");
    return safe("categorias", data, error, []);
  } catch (e) {
    return safe("categorias", null, e, []);
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const { data, error } = await publicClient()
      .from("categories")
      .select("id, name, slug")
      .eq("slug", slug)
      .maybeSingle();
    return safe("categoria", data, error, null);
  } catch (e) {
    return safe("categoria", null, e, null);
  }
}

export async function getVideos(limit = 60): Promise<Video[]> {
  return (await getVideosPage({ limit })).videos;
}

export async function getVideosPage(
  opts: { limit?: number; page?: number; platform?: string; authorId?: string; stadiumId?: string; tagId?: string } = {},
): Promise<{ videos: Video[]; total: number }> {
  const limit = opts.limit ?? 12;
  const from = ((opts.page ?? 1) - 1) * limit;
  try {
    let q = publicClient()
      .from("videos")
      .select(opts.tagId ? `*, ${TAGS}, video_tags!inner(tag_id)` : `*, ${TAGS}`, { count: "exact" })
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .range(from, from + limit - 1);
    if (opts.platform) q = q.eq("platform", opts.platform);
    if (opts.authorId) q = q.eq("author_id", opts.authorId);
    if (opts.stadiumId) q = q.eq("stadium_id", opts.stadiumId);
    if (opts.tagId) q = q.eq("video_tags.tag_id", opts.tagId);
    const { data, error, count } = await q;
    if (error) throw error;
    return { videos: (data ?? []) as unknown as Video[], total: count ?? 0 };
  } catch (e) {
    return { videos: safe("videos", null, e, [] as Video[]), total: 0 };
  }
}

export async function getStadiums(): Promise<Stadium[]> {
  try {
    const { data, error } = await publicClient().from("stadiums").select("*").order("name");
    return safe("estadios", data as Stadium[], error, []);
  } catch (e) {
    return safe("estadios", null, e, []);
  }
}

export async function getStadiumBySlug(slug: string): Promise<Stadium | null> {
  try {
    const { data, error } = await publicClient().from("stadiums").select("*").eq("slug", slug).maybeSingle();
    return safe("estadio", data as Stadium | null, error, null);
  } catch (e) {
    return safe("estadio", null, e, null);
  }
}

export type Poll = { id: string; post_id: string; question: string; options: string[] };

export async function getPoll(postId: string): Promise<Poll | null> {
  try {
    const { data, error } = await publicClient().from("polls").select("id, post_id, question, options").eq("post_id", postId).maybeSingle();
    return safe("encuesta", data as Poll | null, error, null);
  } catch (e) {
    return safe("encuesta", null, e, null);
  }
}

// Encuesta más reciente de una nota YA publicada (para la portada).
// La tabla polls no tiene columna "published": se filtra por la nota asociada.
export async function getLatestPoll(): Promise<Poll | null> {
  try {
    const { data, error } = await publicClient()
      .from("polls")
      .select("id, post_id, question, options, post:posts!inner(status, published_at)")
      .eq("post.status", "published")
      .lte("post.published_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) return safe("encuesta reciente", null, error, null);
    const { id, post_id, question, options } = data as unknown as Poll;
    return { id, post_id, question, options };
  } catch (e) {
    return safe("encuesta reciente", null, e, null);
  }
}

// Notas relacionadas: misma categoría; si no alcanza, se completa con las más recientes.
export async function getRelated(post: Post, limit = 3): Promise<Post[]> {
  const same = post.category_id
    ? await getPosts({ categoryId: post.category_id, excludeId: post.id, limit })
    : [];
  if (same.length >= limit) return same;
  const recent = await getPosts({ excludeId: post.id, limit: limit + same.length });
  const ids = new Set(same.map((p) => p.id));
  return [...same, ...recent.filter((p) => !ids.has(p.id))].slice(0, limit);
}

export async function searchPosts(q: string, limit?: number): Promise<Post[]> {
  const term = q.trim().slice(0, 100);
  if (!term) return [];
  try {
    const base = publicClient().rpc("search_posts", { q: term }).select(LIST_FIELDS);
    const { data, error } = await (limit ? base.limit(limit) : base);
    return safe("busqueda", toListPosts(data), error, []);
  } catch (e) {
    return safe("busqueda", null, e, []);
  }
}

export async function getAuthors(): Promise<Author[]> {
  try {
    const { data, error } = await publicClient()
      .from("authors")
      .select("*")
      .eq("active", true)
      .order("sort_order")
      .order("name");
    return safe("autores", data as Author[], error, []);
  } catch (e) {
    return safe("autores", null, e, []);
  }
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  try {
    const { data, error } = await publicClient()
      .from("authors")
      .select("*")
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();
    return safe("autor", data as Author | null, error, null);
  } catch (e) {
    return safe("autor", null, e, null);
  }
}

export async function getTags(kind?: Tag["kind"]): Promise<Tag[]> {
  try {
    let q = publicClient().from("tags").select("id, slug, name, kind, espn_name").order("name");
    if (kind) q = q.eq("kind", kind);
    const { data, error } = await q;
    return safe("etiquetas", data as Tag[], error, []);
  } catch (e) {
    return safe("etiquetas", null, e, []);
  }
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  try {
    const { data, error } = await publicClient().from("tags").select("id, slug, name, kind, espn_name").eq("slug", slug).maybeSingle();
    return safe("etiqueta", data as Tag | null, error, null);
  } catch (e) {
    return safe("etiqueta", null, e, null);
  }
}

export async function getLiveEntries(postId: string): Promise<LiveEntry[]> {
  try {
    const { data, error } = await publicClient()
      .from("live_entries")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: false })
      .limit(300);
    return safe("envivo", data as LiveEntry[], error, []);
  } catch (e) {
    return safe("envivo", null, e, []);
  }
}

// ---------- Comentarios (M-9) ----------
export type Comment = { id: string; post_id: string; author_name: string; body: string; approved: boolean; created_at: string };
export type PendingComment = Comment & { author_email: string; post: { title: string; slug: string } | null };

// Comentarios aprobados de una nota (visitantes; el correo nunca se pide).
export async function getComments(postId: string): Promise<Comment[]> {
  try {
    const { data, error } = await publicClient()
      .from("comments")
      .select("id, post_id, author_name, body, approved, created_at")
      .eq("post_id", postId)
      .eq("approved", true)
      .order("created_at", { ascending: true })
      .limit(200);
    return safe("comentarios", data as Comment[] | null, error, []);
  } catch (e) {
    return safe("comentarios", null, e, []);
  }
}

// Pendientes de moderar: exige el cliente de admin (resultado de adminClient()); sin él, lista vacía.
// Se recibe como parámetro para que este archivo no dependa de cookies (lo importan componentes de cliente).
type AdminCtx = { supabase: ReturnType<typeof publicClient> } | null;
export async function getPendingComments(ctx: AdminCtx): Promise<PendingComment[]> {
  if (!ctx) return [];
  const { data, error } = await ctx.supabase
    .from("comments")
    .select("id, post_id, author_name, author_email, body, approved, created_at, post:posts(title, slug)")
    .eq("approved", false)
    .order("created_at", { ascending: true })
    .limit(200);
  return safe("comentarios pendientes", data as unknown as PendingComment[] | null, error, []);
}

// Lo más leído (M-1): suma de visitas de los últimos días (función most_read_posts, migración
// 20261205030000). La tabla post_views solo la lee un admin, por eso se usa esa función.
// Si la función aún no existe o no hay visitas, se muestran las más recientes.
export async function getMostRead(limit = 5, days = 7): Promise<Post[]> {
  try {
    const { data, error } = await publicClient()
      .rpc("most_read_posts", { p_days: days, p_limit: limit })
      .select(LIST_FIELDS);
    if (error) throw error;
    const posts = toListPosts(data);
    if (posts.length > 0) return posts;
  } catch (e) {
    console.warn("[datos] lo más leído (se usan las más recientes):", (e as { message?: string }).message ?? e);
  }
  return getRecentPosts(limit);
}

// Para /guardados: títulos de las notas que la persona guardó en su navegador.
export async function getPostsBySlugs(slugs: string[]): Promise<Post[]> {
  const list = slugs.filter((s) => /^[a-z0-9-]{1,120}$/.test(s)).slice(0, 50);
  if (list.length === 0) return [];
  try {
    const { data, error } = await publicClient()
      .from("posts")
      .select(LIST_FIELDS)
      .in("slug", list)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString());
    return safe("guardados", toListPosts(data), error, []);
  } catch (e) {
    return safe("guardados", null, e, []);
  }
}
