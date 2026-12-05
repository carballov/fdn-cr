import { NextResponse, type NextRequest } from "next/server";
import { getPostsBySlugs } from "@/lib/data";

// M-11: datos de las notas guardadas (los slugs viven en el navegador de cada persona).
export async function GET(req: NextRequest) {
  const slugs = (req.nextUrl.searchParams.get("slugs") ?? "").split(",").filter(Boolean).slice(0, 50);
  const posts = await getPostsBySlugs(slugs);
  return NextResponse.json({ posts }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
