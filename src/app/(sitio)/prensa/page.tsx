import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAuthors, getPosts, getStadiums, getVideosPage } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { site, sponsorNames } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Kit de prensa",
  description: `Datos, cifras, logos y contacto de ${site.name} para medios, patrocinadores y entidades.`,
  alternates: { canonical: "/prensa" },
};

// 25. Kit de prensa: todo lo que una entidad o un patrocinador necesita sobre FDN.
export default async function Prensa() {
  const [authors, posts, { total: videos }, stadiums] = await Promise.all([getAuthors(), getPosts({ limit: 1000, withReading: false }), getVideosPage({ limit: 1 }), getStadiums()]);
  const stats = [
    { n: videos, label: "videos publicados" },
    { n: posts.length, label: "publicaciones" },
    { n: stadiums.length, label: "estadios visitados" },
    { n: authors.length, label: "periodistas" },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Kit de prensa</h1>
      <p className="mt-4 text-lg text-neutral-700 max-w-3xl">{site.description}</p>

      <section aria-labelledby="ficha" className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-neutral-200 p-5">
          <h2 id="ficha" className="font-display font-black text-xl">Ficha del medio</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-neutral-500">Nombre</dt><dd>{site.name}</dd>
            <dt className="text-neutral-500">Lema</dt><dd>{site.tagline}</dd>
            <dt className="text-neutral-500">Fundado</dt><dd>{formatDate(`${site.founded}T12:00:00-06:00`)}</dd>
            <dt className="text-neutral-500">Cobertura</dt><dd>{site.coverage}</dd>
            <dt className="text-neutral-500">Misión</dt><dd>{site.mission}</dd>
            <dt className="text-neutral-500">Fundadores</dt>
            <dd>{authors.map((a, i) => (<span key={a.id}>{i > 0 && ", "}<Link href={`/autor/${a.slug}`} className="underline">{a.name}</Link> ({a.role.toLowerCase()})</span>))}</dd>
            <dt className="text-neutral-500">Contacto</dt>
            <dd><a href={`mailto:${site.email}`} className="text-rojo underline break-all">{site.email}</a><br />{site.phone}</dd>
            <dt className="text-neutral-500">Patrocinadores</dt><dd>{sponsorNames.join(", ")}</dd>
          </dl>
        </div>
        <div className="rounded-lg bg-ink text-white p-5">
          <h2 className="font-display font-black text-xl">En cifras</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display font-black text-4xl">{s.n}</dd>
                <dd className="text-sm text-white/70">{s.label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-white/60">Cifras del sitio, actualizadas automáticamente.</p>
        </div>
      </section>

      <section aria-labelledby="logos" className="mt-10">
        <h2 id="logos" className="rotulo text-2xl">Logos</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {[
            { src: "/img/fdn-logo-fondo-negro.png", label: "Logo sobre fondo negro", bg: "bg-ink" },
            { src: "/img/fdn-logo-fondo-blanco.png", label: "Logo sobre fondo blanco", bg: "bg-white border border-neutral-200" },
          ].map((l) => (
            <figure key={l.src} className={`rounded-lg p-6 ${l.bg}`}>
              <Image src={l.src} alt={l.label} width={200} height={200} className="mx-auto rounded-full" />
              <figcaption className="mt-4 text-center">
                <a href={l.src} download className="inline-block rounded-md bg-rojo text-white text-sm font-semibold px-4 py-2 hover:bg-rojo-oscuro">
                  Descargar PNG
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-3 text-sm text-neutral-600">Colores: negro #0B0B0C, rojo #D7121F y blanco. Por favor no deforme ni cambie los colores del logo.</p>
      </section>

      <section aria-labelledby="enlaces" className="mt-10">
        <h2 id="enlaces" className="rotulo text-2xl">Redes</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {site.socials.filter((s) => s.url).map((s) => (
            <li key={s.name}><a href={s.url!} target="_blank" rel="noopener noreferrer" className="underline">{s.name}: {s.handle}</a></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
