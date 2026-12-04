"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavItem } from "./Header";

export function MobileMenu({ links }: { links: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="menu-movil"
        className="p-2 rounded hover:bg-white/10"
      >
        <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav id="menu-movil" aria-label="Menú móvil" className="absolute left-0 right-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-ink border-b-4 border-rojo">
          <ul className="px-4 py-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="block py-3 text-lg font-semibold border-b border-white/10 last:border-0 aria-[current=page]:text-rojo"
                >
                  {l.label}
                </Link>
                {l.children && (
                  <ul className="pb-3 pl-4 space-y-1">
                    {l.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          onClick={() => setOpen(false)}
                          aria-current={pathname === c.href ? "page" : undefined}
                          className="block py-2 font-semibold text-white/90 aria-[current=page]:text-rojo"
                        >
                          {c.label}
                        </Link>
                        {c.children && (
                          <ul className="flex flex-wrap gap-2 pb-1">
                            {c.children.map((g) => (
                              <li key={g.href}>
                                <Link
                                  href={g.href}
                                  onClick={() => setOpen(false)}
                                  aria-current={pathname === g.href ? "page" : undefined}
                                  className="block rounded border border-white/25 px-2.5 py-1 text-sm font-semibold aria-[current=page]:bg-rojo aria-[current=page]:border-rojo"
                                >
                                  {g.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
