import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site, sponsors } from "@/lib/site";
import { Pendiente } from "@/components/Pendiente";

export const metadata: Metadata = {
  title: "Patrocinio: anúnciese en FDN",
  description: `Patrocinadores de ${site.name} y formatos para anunciarse con nosotros.`,
  alternates: { canonical: "/patrocinio" },
};

// Formatos PROPUESTOS: el equipo debe confirmar qué ofrece.
const formats = [
  { title: "Banner en el sitio", text: "Su logo en el pie de todas las páginas de FDN, con enlace a su página o redes." },
  { title: "Presencia en video", text: "Su marca en el cintillo de las entrevistas y coberturas desde el estadio." },
  { title: "Contenido patrocinado", text: "Publicaciones o videos realizados con su marca, siempre identificados como patrocinados." },
];

export default function Patrocinio() {
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hola FDN, me interesa patrocinar.")}`;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Patrocinio</h1>

      <section aria-labelledby="patrocinadores" className="mt-8">
        <h2 id="patrocinadores" className="font-display font-black text-xl">Nos acompañan</h2>
        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {sponsors.map((sp) => (
            <li key={sp.logo} className="rounded-lg border border-neutral-200 p-5 flex flex-col">
              <div className="flex-1 flex items-center justify-center bg-white min-h-40">
                <Image
                  src={sp.logo}
                  alt={`Logo de ${sp.brands.map((b) => b.name).join(" y ")}`}
                  width={sp.width}
                  height={sp.height}
                  className="max-h-40 w-auto h-auto"
                />
              </div>
              <ul className="mt-4 space-y-2 border-t border-neutral-100 pt-3">
                {sp.brands.map((b) => (
                  <li key={b.name} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{b.name}</span>
                    {b.url ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer sponsored" className="text-sm text-rojo font-semibold hover:underline">
                        Visitar →
                      </a>
                    ) : (
                      <Pendiente>PENDIENTE: web o Instagram</Pendiente>
                    )}
                  </li>
                ))}
              </ul>
              {sp.phone && (
                <a
                  href={`https://wa.me/${sp.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="mt-3 inline-flex items-center gap-2 self-start rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  WhatsApp {sp.phone}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="formatos" className="mt-12">
        <h2 id="formatos" className="rotulo text-2xl">Anúnciese en FDN</h2>
        <div className="mt-2"><Pendiente>PENDIENTE: formatos propuestos, falta confirmación del equipo</Pendiente></div>
        <p className="mt-3 text-neutral-700 max-w-2xl">
          FDN llega a aficionados de la Liga Tica, el fútbol europeo y las selecciones a través de este sitio y de nuestras redes.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {formats.map((f, i) => (
            <div key={f.title} className="rounded-lg bg-papel p-5">
              <p className="font-display font-black italic text-rojo text-3xl">{i + 1}</p>
              <h3 className="font-display font-extrabold text-lg mt-1">{f.title}</h3>
              <p className="text-sm text-neutral-700 mt-2">{f.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] text-white font-semibold px-5 py-3 rounded-md hover:opacity-90">
            Consultar por WhatsApp
          </a>
          <a href={`mailto:${site.email}?subject=${encodeURIComponent("Patrocinio en FDN")}`} className="bg-ink text-white font-semibold px-5 py-3 rounded-md hover:bg-rojo">
            Escribir al correo
          </a>
          <Link href="/contacto" className="border border-neutral-300 font-semibold px-5 py-3 rounded-md hover:border-rojo">
            Formulario de contacto
          </Link>
        </div>
      </section>
    </div>
  );
}
