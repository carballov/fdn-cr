import type { Metadata } from "next";
import Image from "next/image";
import { site, team, PENDIENTE, type Person } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { SocialIcon } from "@/components/SocialIcon";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contacto y equipo",
  description: `Contacto, redes sociales y equipo de ${site.name}: ${team.map((p) => p.name).join(" e ")}.`,
  alternates: { canonical: "/contacto" },
};

function Pendiente({ children }: { children: string }) {
  return (
    <span className="inline-block rounded bg-yellow-100 border border-yellow-300 px-2 py-0.5 text-xs font-semibold text-yellow-900">
      {children}
    </span>
  );
}

function PersonCard({ p }: { p: Person }) {
  return (
    <article id={p.slug} className="rounded-lg border border-neutral-200 p-5 scroll-mt-24">
      <div className="flex items-center gap-4">
        {p.photo ? (
          <Image src={p.photo} alt={`Foto de ${p.name}`} width={96} height={96} className="rounded-full object-cover w-24 h-24" />
        ) : (
          <div className="w-24 h-24 shrink-0 rounded-full bg-neutral-200 flex items-center justify-center text-center p-2">
            <Pendiente>{PENDIENTE("foto")}</Pendiente>
          </div>
        )}
        <div>
          <h3 className="font-display font-black text-xl leading-tight">{p.name}</h3>
          <p className="text-rojo font-semibold text-sm">{p.role}</p>
          {p.instagram && (
            <a
              href={p.instagram.url}
              target="_blank"
              rel="noopener noreferrer me"
              className="mt-1 inline-flex items-center gap-1.5 text-sm text-neutral-700 hover:text-rojo"
            >
              <SocialIcon name="Instagram" className="w-4 h-4" /> {p.instagram.handle}
            </a>
          )}
        </div>
      </div>
      <div className="mt-4 space-y-2 text-neutral-800 text-[15px]">
        {p.bioIsDraft && <Pendiente>PENDIENTE: bio propuesta, falta aprobación</Pendiente>}
        {p.bio.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
    </article>
  );
}

export default function Contacto() {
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
    founder: team.map((p) => ({
      "@type": "Person",
      name: p.name,
      jobTitle: p.role,
      url: `${site.url}/contacto#${p.slug}`,
      ...(p.instagram ? { sameAs: [p.instagram.url] } : {}),
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Contacto y equipo</h1>

      <section aria-labelledby="sobre-fdn" className="mt-8 rounded-lg bg-ink text-white p-6 md:p-8 relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-24 bg-rojo -skew-x-12 translate-x-10" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <h2 id="sobre-fdn" className="rotulo text-2xl">Sobre FDN</h2>
          <p className="mt-3 text-lg text-white/90">{site.mission}</p>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 text-sm">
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
      </section>

      <section aria-labelledby="equipo" className="mt-10">
        <h2 id="equipo" className="rotulo text-2xl">Equipo</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {team.map((p) => (
            <PersonCard key={p.slug} p={p} />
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
