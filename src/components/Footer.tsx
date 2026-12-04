import Image from "next/image";
import Link from "next/link";
import { site, sponsorNames } from "@/lib/site";
import { SocialIcon } from "./SocialIcon";
import { NewsletterForm } from "./NewsletterForm";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-white mt-16">
      <section aria-label="Patrocinadores" className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <Link href="/patrocinio" aria-label="Ver patrocinadores">
          <Image
            src="/img/patrocinadores.webp"
            alt={`Patrocinado por ${sponsorNames.join(", ")}`}
            width={960}
            height={220}
            className="mx-auto w-full max-w-2xl h-auto"
          />
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 md:grid-cols-3 [&>*]:min-w-0">
        <div>
          <p className="font-display font-black italic text-2xl">
            FD<span className="text-rojo">N</span> Costa Rica
          </p>
          <p className="text-sm text-white/70 mt-1">{site.tagline}</p>
          <p className="text-sm text-white/80 mt-4">
            Fundado por{" "}
            <Link href="/autor/gabriel-sarceno" className="underline underline-offset-2">Gabriel Sarceño</Link> e{" "}
            <Link href="/autor/isaac-vargas" className="underline underline-offset-2">Isaac Vargas</Link>
          </p>
        </div>
        <nav aria-label="Secciones">
          <h2 className="text-xs uppercase tracking-widest text-white/60 mb-3">Secciones</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/articulos" className="hover:text-rojo">Publicaciones</Link></li>
            <li><Link href="/liga-tica" className="hover:text-rojo">Liga Tica: tabla e historia</Link></li>
            <li><Link href="/mas-futbol" className="hover:text-rojo">Más fútbol: ascenso, juveniles y femenino</Link></li>
            <li><Link href="/estadios" className="hover:text-rojo">Estadios</Link></li>
            <li><Link href="/videos" className="hover:text-rojo">Clips y videos</Link></li>
            <li><Link href="/guardados" className="hover:text-rojo">Guardados</Link></li>
            <li><Link href="/sobre" className="hover:text-rojo">Sobre FDN</Link></li>
            <li><Link href="/patrocinio" className="hover:text-rojo">Patrocinio</Link></li>
            <li><Link href="/contacto" className="hover:text-rojo">Contacto</Link></li>
            <li><Link href="/equipos" className="hover:text-rojo">Equipos</Link></li>
            <li><Link href="/prensa" className="hover:text-rojo">Kit de prensa</Link></li>
            <li><a href="/rss.xml" className="hover:text-rojo">RSS</a></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-xs uppercase tracking-widest text-white/60 mb-3">Boletín semanal</h2>
          <div className="mb-6">
            <NewsletterForm dark />
          </div>
          {site.whatsappChannel && (
            <a
              href={site.whatsappChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Seguir el canal de WhatsApp
            </a>
          )}
          <h2 className="text-xs uppercase tracking-widest text-white/60 mb-3">Síganos</h2>
          <ul className="flex flex-wrap gap-2">
            {site.socials.map((s) =>
              s.url ? (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-rojo transition-colors"
                  >
                    <SocialIcon name={s.name} />
                    <span className="sr-only">{s.name} {s.handle}</span>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/60">
          © {year} {site.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
