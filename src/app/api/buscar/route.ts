import { NextResponse, type NextRequest } from "next/server";
import { searchPosts } from "@/lib/data";

// M-13: sugerencias mientras se escribe en /buscar (máximo 5, solo lo necesario para mostrarlas).
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const posts = await searchPosts(q, 5);
  return NextResponse.json(
    { results: posts.map((p) => ({ slug: p.slug, title: p.title, category: p.category?.name ?? null })) },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" } },
  );
}
