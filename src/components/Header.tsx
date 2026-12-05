import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import { NavDropdown } from "./NavDropdown";
import { femenino, masFutbolMenu } from "@/lib/secciones";

export type NavItem = { href: string; label: string; children?: NavItem[] };

export const navLinks: NavItem[] = [
  { href: "/articulos", label: "Publicaciones" },
  { href: "/liga-tica", label: "Liga Tica" },
  {
    href: "/mas-futbol",
    label: "Más fútbol",
    children: masFutbolMenu.map((s) => ({
      href: `/mas-futbol/${s.slug}`,
      label: s.name,
      children: s.categorias?.map((c) => ({ href: `/mas-futbol/${s.slug}/${c.slug}`, label: c.name })),
    })),
  },
  { href: `/mas-futbol/${femenino.slug}`, label: "Femenino" },
  { href: "/juegos", label: "Juegos" },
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
        <nav aria-label="Principal" className="hidden lg:block ml-auto">
          <ul className="flex items-center gap-0 xl:gap-0.5 text-[13px] xl:text-sm font-semibold whitespace-nowrap">
            {navLinks.map((l) =>
              l.children ? (
                <NavDropdown key={l.href} item={l} />
              ) : (
                <li key={l.href}>
                  <Link href={l.href} className="px-2 xl:px-2.5 py-2 rounded hover:bg-white/10 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-0.5 lg:-mr-2">
          <ThemeToggle />
          <Link href="/buscar" className="p-2 rounded hover:bg-white/10" aria-label="Buscar publicaciones">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </Link>
          <Link href="/guardados" className="p-2 rounded hover:bg-white/10" aria-label="Publicaciones guardadas" title="Guardados">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
            </svg>
          </Link>
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}
