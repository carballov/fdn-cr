import type { Metadata } from "next";
import Image from "next/image";
import { site, PENDIENTE } from "@/lib/site";
import { SocialIcon } from "@/components/SocialIcon";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Contacto y redes sociales de ${site.author.name}, periodista de ${site.name}.`,
  alternates: { canonical: "/contacto" },
};

function Pendiente({ children }: { children: string }) {
  return (
    <span className="inline-block rounded bg-yellow-100 border border-yellow-300 px-2 py-0.5 text-xs font-semibold text-yellow-900">
      {children}
    </span>
  );
}

export default function Contacto() {
  const a = site.author;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: a.fullName,
    alternateName: a.name,
    jobTitle: a.role,
    worksFor: { "@type": "Organization", name: site.name, url: site.url },
    url: `${site.url}/contacto`,
    ...(a.email ? { email: `mailto:${a.email}` } : {}),
    sameAs: site.socials.map((s) => s.url).filter(Boolean),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Contacto</h1>

      <div className="mt-8 grid gap-10 md:grid-cols-5">
        <section aria-labelledby="sobre" className="md:col-span-2">
          <div className="flex items-center gap-4">
            {a.photo ? (
              <Image src={a.photo} alt={`Foto de ${a.name}`} width={112} height={112} className="rounded-full object-cover w-28 h-28" />
            ) : (
              <div className="w-28 h-28 rounded-full bg-neutral-200 flex items-center justify-center text-center p-2">
                <Pendiente>{PENDIENTE("foto")}</Pendiente>
              </div>
            )}
            <div>
              <h2 id="sobre" className="font-display font-black text-2xl leading-tight">{a.name}</h2>
              <p className="text-rojo font-semibold">{a.role} · {site.name}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-neutral-800">
            {a.bioIsDraft && <Pendiente>PENDIENTE: bio propuesta, falta aprobación</Pendiente>}
            {a.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-neutral-500 uppercase tracking-wider text-xs">Correo</dt>
              <dd className="mt-0.5">
                {a.email ? (
                  <a href={`mailto:${a.email}`} className="text-rojo font-semibold hover:underline">{a.email}</a>
                ) : (
                  <Pendiente>{PENDIENTE("correo de contacto")}</Pendiente>
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-neutral-500 uppercase tracking-wider text-xs">Teléfono / WhatsApp</dt>
              <dd className="mt-0.5">
                {a.phone ? (
                  <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="text-rojo font-semibold hover:underline">{a.phone}</a>
                ) : (
                  <Pendiente>{PENDIENTE("teléfono / WhatsApp")}</Pendiente>
                )}
              </dd>
            </div>
          </dl>

          <h3 className="mt-8 font-semibold text-neutral-500 uppercase tracking-wider text-xs">Redes sociales</h3>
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
