import { publicClient } from "./supabase/public";

export type Category = { id: string; name: string; slug: string };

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
  category?: Category | null;
};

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

const LIST_FIELDS =
  "id, slug, title, excerpt, cover_url, cover_alt, cover_credit, author, category_id, status, featured, published_at, created_at, updated_at, category:categories(id, name, slug)";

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

export async function getPosts(opts: { categoryId?: string; limit?: number } = {}): Promise<Post[]> {
  try {
    let q = publicClient()
      .from("posts")
      .select(LIST_FIELDS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(opts.limit ?? 60);
    if (opts.categoryId) q = q.eq("category_id", opts.categoryId);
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
      .select("*, category:categories(id, name, slug)")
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
