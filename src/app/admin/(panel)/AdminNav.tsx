"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Publicaciones", icon: "M4 5h16M4 10h16M4 15h10M4 20h7" },
  { href: "/admin/publicaciones/nueva", label: "Escribir", icon: "M12 5v14M5 12h14" },
  { href: "/admin/videos", label: "Videos", icon: "M4 6h11v12H4zM15 10l5-3v10l-5-3" },
  { href: "/admin/equipo", label: "Equipo", icon: "M8 11a3 3 0 100-6 3 3 0 000 6zM2 20a6 6 0 0112 0M17 11a3 3 0 100-6M22 20a6 6 0 00-6-6" },
  { href: "/admin/mensajes", label: "Mensajes", icon: "M3 6h18v12H3zM3 6l9 7 9-7" },
  { href: "/admin/comentarios", label: "Comentarios", icon: "M4 5h16v11H9l-5 4z" },
];

export function AdminNav({ unread, mobile = false }: { unread: number; mobile?: boolean }) {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/admin"
      ? pathname === "/admin" || (pathname.startsWith("/admin/publicaciones/") && !pathname.endsWith("/nueva"))
      : pathname.startsWith(href);

  return (
    <nav aria-label="Panel">
      <ul className={mobile ? "grid grid-cols-6" : "flex gap-1"}>
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={active(it.href) ? "page" : undefined}
              className={
                mobile
                  ? "relative flex flex-col items-center gap-0.5 py-2 text-[11px] text-white/70 aria-[current=page]:text-white"
                  : "relative flex items-center gap-2 px-3 py-1.5 rounded text-sm text-white/80 hover:bg-white/10 aria-[current=page]:bg-white/15 aria-[current=page]:text-white"
              }
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className={mobile ? "" : "w-4 h-4"}>
                <path d={it.icon} />
              </svg>
              {it.label}
              {it.href === "/admin/mensajes" && unread > 0 && (
                <span className="absolute top-1 right-1/4 md:static min-w-5 h-5 px-1 rounded-full bg-rojo text-white text-[11px] font-bold flex items-center justify-center">
                  {unread}
                  <span className="sr-only"> sin leer</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
