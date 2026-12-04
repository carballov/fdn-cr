import { NextResponse, type NextRequest } from "next/server";
import { ARTICLES_PAGE_SIZE as PAGE_SIZE, getPosts } from "@/lib/data";

// M-12: siguiente página de /articulos para el botón "Cargar más".
export async function GET(req: NextRequest) {
  const raw = Number(req.nextUrl.searchParams.get("page") ?? "1");
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 500 ? raw : 1;
  // Se pide uno de más para saber si quedan publicaciones sin mostrar.
  const posts = await getPosts({ offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE + 1 });
  return NextResponse.json(
    { posts: posts.slice(0, PAGE_SIZE), hasMore: posts.length > PAGE_SIZE },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
