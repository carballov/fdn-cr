import { publicClient } from "./supabase/public";

export type Category = { id: string; name: string; slug: string };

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
  category?: Category | null;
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
};

const WRITER = "writer:authors(id, slug, name, role, photo_url)";
const CATEGORY = "category:categories(id, name, slug)";
const LIST_FIELDS = `id, slug, title, excerpt, cover_url, cover_alt, cover_credit, author, author_id, category_id, status, featured, published_at, created_at, updated_at, ${CATEGORY}, ${WRITER}`;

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
    return safe("posts recientes", data as unknown as Post[], error, []);
  } catch (e) {
    return safe("posts recientes", null, e, []);
  }
}

export async function getPosts(
  opts: { categoryId?: string; authorId?: string; excludeId?: string; limit?: number } = {},
): Promise<Post[]> {
  try {
    let q = publicClient()
      .from("posts")
      .select(LIST_FIELDS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(opts.limit ?? 60);
    if (opts.categoryId) q = q.eq("category_id", opts.categoryId);
    if (opts.authorId) q = q.eq("author_id", opts.authorId);
    if (opts.excludeId) q = q.neq("id", opts.excludeId);
    const { data, error } = await q;
    return safe("posts", data as unknown as Post[], error, []);
  } catch (e) {
    return safe("posts", null, e, []);
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data, error } = await publicClient()
      .from("posts")
      .select(`*, ${CATEGORY}, ${WRITER}`)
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
  try {
    const { data, error } = await publicClient()
      .from("videos")
      .select("*")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit);
    return safe("videos", data as Video[], error, []);
  } catch (e) {
    return safe("videos", null, e, []);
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

export async function searchPosts(q: string): Promise<Post[]> {
  const term = q.trim().slice(0, 100);
  if (!term) return [];
  try {
    const { data, error } = await publicClient()
      .rpc("search_posts", { q: term })
      .select(LIST_FIELDS);
    return safe("busqueda", data as unknown as Post[], error, []);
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
