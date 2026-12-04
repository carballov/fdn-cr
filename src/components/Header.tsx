import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

export const navLinks = [
  { href: "/articulos", label: "Publicaciones" },
  { href: "/liga-tica", label: "Liga Tica" },
  { href: "/mas-futbol", label: "Más fútbol" },
  { href: "/videos", label: "Videos" },
  { href: "/estadios", label: "Estadios" },
  { href: "/sobre", label: "Sobre FDN" },
  { href: "/contacto", label: "Contacto" },
];

export function Header() {
  return (
    <header className="bg-ink text-white sticky top-0 z-40 border-b-4 border-rojo">
      <a href="#contenido" className="skip-link bg-white text-ink px-3 py-2 rounded font-semibold">
        Saltar al contenido
      </a>
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0" aria-label={`${site.name}, ir a la portada`}>
          <Image
            src="/img/logo-oscuro.webp"
            alt=""
            width={44}
            height={44}
            priority
            className="rounded-full"
          />
          <span className="leading-none min-w-0">
            <span className="block font-display font-black italic text-xl tracking-tight">
              FD<span className="text-rojo">N</span> <span className="font-bold not-italic text-base">Costa Rica</span>
            </span>
            <span className="block truncate text-[10px] uppercase tracking-[0.15em] sm:tracking-[0.2em] text-white/70 mt-1">
              {site.tagline}
            </span>
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden md:block ml-auto">
          <ul className="flex items-center gap-0.5 text-sm font-semibold">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="px-3 py-2 rounded hover:bg-white/10 transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 md:-mr-2">
          <ThemeToggle />
          <Link href="/buscar" className="p-2 rounded hover:bg-white/10" aria-label="Buscar publicaciones">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </Link>
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}
