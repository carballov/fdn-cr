import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAuthors } from "@/lib/data";
import { editorial, historia, site } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { TeamCard } from "@/components/TeamCard";
import { Pendiente } from "@/components/Pendiente";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sobre FDN",
  description: `Quiénes somos, línea editorial, principios y equipo de ${site.name}.`,
  alternates: { canonical: "/sobre" },
};

export default async function Sobre() {
  const authors = await getAuthors();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: site.name,
    url: site.url,
    logo: `${site.url}/img/logo-oscuro-512.jpg`,
    foundingDate: site.founded,
    email: `mailto:${site.email}`,
    telephone: site.phone,
    sameAs: site.socials.map((s) => s.url).filter(Boolean),
    publishingPrinciples: `${site.url}/sobre#principios`,
    correctionsPolicy: `${site.url}/sobre#correcciones`,
    founder: authors.map((a) => ({ "@type": "Person", name: a.name, jobTitle: a.role, url: `${site.url}/autor/${a.slug}` })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="rounded-lg bg-ink text-white p-6 md:p-10 relative overflow-hidden grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <h1 className="rotulo text-3xl md:text-4xl">Sobre FDN</h1>
          <p className="mt-4 text-xl text-white/90">{site.mission}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <dt className="uppercase tracking-wider text-xs text-white/60">Fundado</dt>
              <dd className="mt-0.5 font-semibold">{formatDate(`${site.founded}T12:00:00-06:00`)}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider text-xs text-white/60">Cobertura</dt>
              <dd className="mt-0.5 font-semibold">{site.coverage}</dd>
            </div>
          </dl>
        </div>
        <Image src="/img/logo-oscuro.webp" alt="Logo de FDN Costa Rica" width={160} height={160} className="relative rounded-full hidden md:block" />
      </section>

      <div className="mt-12 grid gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-12">
          {editorial.isDraft && (
            <Pendiente>PENDIENTE: textos editoriales propuestos, falta aprobación del equipo</Pendiente>
          )}
          <section aria-labelledby="historia-t" id="historia" className="scroll-mt-24">
            <h2 id="historia-t" className="rotulo text-2xl">Nuestra historia</h2>
            {historia.length > 0 ? (
              <div className="mt-3 space-y-4 text-lg text-neutral-800">
                {historia.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            ) : (
              <p className="mt-3">
                <Pendiente>PENDIENTE: historia de cómo nació FDN, contada por Gabriel e Isaac</Pendiente>
              </p>
            )}
          </section>

          <section aria-labelledby="linea">
            <h2 id="linea" className="rotulo text-2xl">Línea editorial</h2>
            <p className="mt-3 text-lg text-neutral-800">{editorial.line}</p>
          </section>

          <section aria-labelledby="principios-t" id="principios" className="scroll-mt-24">
            <h2 id="principios-t" className="rotulo text-2xl">Principios</h2>
            <ol className="mt-4 space-y-3">
              {editorial.principles.map((p, i) => (
                <li key={i} className="flex gap-3 text-neutral-800">
                  <span className="font-display font-black italic text-rojo text-xl leading-none w-6 shrink-0">{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="correcciones-t" id="correcciones" className="scroll-mt-24">
            <h2 id="correcciones-t" className="rotulo text-2xl">Política de correcciones</h2>
            <p className="mt-3 text-neutral-800">{editorial.corrections}</p>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg bg-papel p-5">
            <h2 className="font-display font-black text-lg">Contacto</h2>
            <p className="text-sm mt-2">
              <a href={`mailto:${site.email}`} className="text-rojo font-semibold break-all hover:underline">{site.email}</a>
            </p>
            <p className="text-sm mt-1">
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                WhatsApp {site.phone}
              </a>
            </p>
            <Link href="/contacto" className="inline-block mt-4 bg-ink text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-rojo">
              Escribirnos
            </Link>
          </div>
          <div className="rounded-lg border border-neutral-200 p-5">
            <h2 className="font-display font-black text-lg">¿Quiere anunciarse?</h2>
            <p className="text-sm text-neutral-700 mt-2">Conozca los formatos de patrocinio en FDN.</p>
            <Link href="/patrocinio" className="inline-block mt-3 text-sm font-semibold text-rojo hover:underline">
              Ver patrocinio →
            </Link>
          </div>
        </aside>
      </div>

      <section aria-labelledby="equipo-t" id="equipo" className="mt-14 scroll-mt-24">
        <h2 id="equipo-t" className="rotulo text-2xl border-b-2 border-ink pb-2">Equipo</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {authors.map((a) => (
            <TeamCard key={a.id} a={a} />
          ))}
        </div>
      </section>
    </div>
  );
}
