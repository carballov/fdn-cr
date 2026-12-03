import type { Metadata } from "next";
import Link from "next/link";
import { site, PENDIENTE } from "@/lib/site";
import { getAuthors } from "@/lib/data";
import { SocialIcon } from "@/components/SocialIcon";
import { TeamCard } from "@/components/TeamCard";
import { Pendiente } from "@/components/Pendiente";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contacto y equipo",
  description: `Contacto, redes sociales y equipo de ${site.name}.`,
  alternates: { canonical: "/contacto" },
};

export const revalidate = 300;

export default async function Contacto() {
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
    founder: authors.map((a) => ({ "@type": "Person", name: a.name, jobTitle: a.role, url: `${site.url}/autor/${a.slug}` })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Contacto y equipo</h1>

      <section aria-labelledby="equipo-t" id="equipo" className="mt-8 scroll-mt-24">
        <div className="flex items-end justify-between gap-3">
          <h2 id="equipo-t" className="rotulo text-2xl">Equipo</h2>
          <Link href="/sobre" className="text-sm font-semibold text-rojo hover:underline">Sobre FDN →</Link>
        </div>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {authors.map((a) => (
            <TeamCard key={a.id} a={a} />
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-10 md:grid-cols-5">
        <section aria-labelledby="datos" className="md:col-span-2">
          <h2 id="datos" className="rotulo text-2xl">Datos de contacto</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-neutral-500 uppercase tracking-wider text-xs">Correo</dt>
              <dd className="mt-0.5">
                <a href={`mailto:${site.email}`} className="text-rojo font-semibold hover:underline break-all">{site.email}</a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-neutral-500 uppercase tracking-wider text-xs">Teléfono y WhatsApp</dt>
              <dd className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-rojo font-semibold hover:underline">{site.phone}</a>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-green-700 hover:underline">
                  Escribir por WhatsApp
                </a>
              </dd>
            </div>
          </dl>

          <h3 className="mt-8 font-semibold text-neutral-500 uppercase tracking-wider text-xs">Redes de FDN</h3>
          <ul className="mt-3 space-y-2">
            {site.socials.map((s) => (
              <li key={s.name}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="flex items-center gap-3 rounded-md border border-neutral-200 px-3 py-2.5 hover:border-rojo hover:text-rojo"
                  >
                    <SocialIcon name={s.name} />
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-neutral-500 text-sm ml-auto">{s.handle}</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-3 rounded-md border border-dashed border-neutral-300 px-3 py-2.5">
                    <SocialIcon name={s.name} />
                    <span className="font-semibold">{s.name}</span>
                    <span className="ml-auto"><Pendiente>{PENDIENTE(`enlace de ${s.name}`)}</Pendiente></span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="escribanos" className="md:col-span-3">
          <div className="rounded-lg bg-papel p-5 md:p-8">
            <h2 id="escribanos" className="rotulo text-2xl">Escríbanos</h2>
            <p className="text-neutral-700 mt-2 mb-6">
              Consultas, datos para una nota, entrevistas o propuestas de patrocinio.
            </p>
            <ContactForm />
          </div>
        </section>
      </div>
    </div>
  );
}
