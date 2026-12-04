import { getRecentPosts } from "@/lib/data";
import { NewsTicker } from "./NewsTicker";

export async function NewsTickerServer() {
  const posts = await getRecentPosts(7);
  return <NewsTicker items={posts.map((p) => ({ slug: p.slug, title: p.title }))} />;
}
