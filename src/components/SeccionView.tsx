import Link from "next/link";
import { getCategoryBySlug, getPosts, getTagBySlug, getVideosPage } from "@/lib/data";
import { secciones, type Seccion } from "@/lib/secciones";
import { PostCard } from "@/components/PostCard";
import { VideoCard } from "@/components/VideoCard";

const pill =
  "px-3 py-1 rounded-full border border-neutral-300 aria-[current=page]:bg-ink aria-[current=page]:text-white aria-[current=page]:border-ink";

export async function SeccionView({ s, categoria }: { s: Seccion; categoria?: string }) {
  const cat = s.categorias?.find((c) => c.slug === categoria) ?? null;
  const [category, tag, subTag] = await Promise.all([
    getCategoryBySlug(s.categorySlug),
    getTagBySlug(s.tagSlug),
    cat ? getTagBySlug(cat.tagSlug) : Promise.resolve(null),
  ]);
  // Con categoría: notas de la sección con esa etiqueta y videos con esa etiqueta.
  const videoTag = cat ? subTag : tag;
  const [posts, { videos }] = await Promise.all([
    category && (!cat || subTag)
      ? getPosts({ categoryId: category.id, tagId: subTag?.id, limit: 30 })
      : Promise.resolve([]),
    videoTag ? getVideosPage({ tagId: videoTag.id, limit: 24 }) : Promise.resolve({ videos: [], total: 0 }),
  ]);
  const empty = posts.length === 0 && videos.length === 0;
  const title = cat ? `${s.name} ${cat.name}` : s.name;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Secciones" className="flex flex-wrap gap-2 text-sm font-semibold">
        <Link href="/mas-futbol" className="text-rojo hover:underline mr-2">← Más fútbol</Link>
        {secciones.map((x) => (
          <Link
            key={x.slug}
            href={`/mas-futbol/${x.slug}`}
            aria-current={x.slug === s.slug && !cat ? "page" : undefined}
            className={pill}
          >
            {x.short}
          </Link>
        ))}
      </nav>

      <header className="mt-5 rounded-lg p-6 md:p-8 text-white relative overflow-hidden" style={{ background: s.color }}>
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <h1 className="relative font-display font-black italic text-3xl md:text-5xl">{title}</h1>
        <p className="relative mt-3 max-w-2xl pr-14 text-white/90 text-lg">{s.intro}</p>
      </header>

      {s.categorias && (
        <nav aria-label={`Categorías de ${s.name}`} className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <Link href={`/mas-futbol/${s.slug}`} aria-current={!cat ? "page" : undefined} className={pill}>
            Todas
          </Link>
          {s.categorias.map((c) => (
            <Link
              key={c.slug}
              href={`/mas-futbol/${s.slug}/${c.slug}`}
              aria-current={c.slug === cat?.slug ? "page" : undefined}
              className={pill}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {s.note && (
        <p role="note" className="mt-6 rounded-lg border border-neutral-200 bg-papel p-4 text-sm text-neutral-700">
          <strong>Protección de menores.</strong> {s.note}{" "}
          <Link href="/sobre#principios" className="text-rojo underline">Ver nuestros principios</Link>.
        </p>
      )}

      {empty && (
        <p className="mt-10 text-neutral-600">
          {cat ? `Todavía no hay contenido de la ${cat.name}.` : "Muy pronto: FDN empieza a cubrir esta sección."}
        </p>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="s-notas" className="mt-10">
          <h2 id="s-notas" className="rotulo text-2xl border-b-2 border-ink pb-2">Notas</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section aria-labelledby="s-videos" className="mt-10">
          <h2 id="s-videos" className="rotulo text-2xl border-b-2 border-ink pb-2">Videos</h2>
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        </section>
      )}
    </div>
  );
}
