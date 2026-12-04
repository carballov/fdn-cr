"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "./Header";

export function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  const active = pathname.startsWith(item.href);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="menu-mas-futbol"
        className={`flex items-center gap-1 px-2 xl:px-2.5 py-2 rounded hover:bg-white/10 transition-colors ${active ? "underline decoration-rojo decoration-2 underline-offset-4" : ""}`}
      >
        {item.label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" className={open ? "rotate-180" : ""}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          id="menu-mas-futbol"
          className="absolute left-0 top-full mt-2 w-72 rounded-lg bg-ink text-white shadow-xl ring-1 ring-white/15 border-t-4 border-rojo p-2"
        >
          <ul>
            {item.children?.map((c) => (
              <li key={c.href} className="border-b border-white/10 last:border-0">
                <Link href={c.href} onClick={() => setOpen(false)} className="block rounded px-3 py-2 font-bold hover:bg-white/10">
                  {c.label}
                </Link>
                {c.children && (
                  <ul className="grid grid-cols-4 gap-1 px-2 pb-2">
                    {c.children.map((g) => (
                      <li key={g.href}>
                        <Link
                          href={g.href}
                          onClick={() => setOpen(false)}
                          className="block rounded border border-white/20 px-1 py-1 text-center text-xs font-semibold hover:border-rojo hover:bg-rojo"
                        >
                          {g.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li>
              <Link href={item.href} onClick={() => setOpen(false)} className="block rounded px-3 py-2 text-sm text-white/80 font-semibold hover:bg-white/10">
                Ver todo Más fútbol →
              </Link>
            </li>
          </ul>
        </div>
      )}
    </li>
  );
}
