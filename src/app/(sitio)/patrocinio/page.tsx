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
        <div className="mt-4 rounded-lg bg-ink p-4">
          <Image
            src="/img/patrocinadores.webp"
            alt={`Patrocinado por ${sponsors.map((s) => s.name).join(", ")}`}
            width={960}
            height={220}
            className="mx-auto w-full max-w-3xl h-auto"
          />
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {sponsors.map((s) => (
            <li key={s.name} className="rounded-lg border border-neutral-200 p-4">
              <p className="font-semibold">{s.name}</p>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer sponsored" className="text-sm text-rojo font-semibold hover:underline">
                  Visitar →
                </a>
              ) : (
                <div className="mt-1"><Pendiente>PENDIENTE: página web o Instagram</Pendiente></div>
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
