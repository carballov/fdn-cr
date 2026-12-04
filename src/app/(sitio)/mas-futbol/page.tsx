import type { Metadata } from "next";
import Link from "next/link";
import { secciones } from "@/lib/secciones";

export const metadata: Metadata = {
  title: "Más fútbol",
  description: "Liga de Ascenso, juveniles y fútbol femenino en FDN Costa Rica.",
  alternates: { canonical: "/mas-futbol" },
};

export default function MasFutbol() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Más fútbol</h1>
      <p className="mt-4 text-neutral-700 max-w-2xl">Porque el fútbol tico es mucho más que la Primera División.</p>
      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {secciones.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/mas-futbol/${s.slug}`}
              className="group relative flex h-full min-h-56 flex-col overflow-hidden rounded-lg p-6 text-white hover:-translate-y-0.5 transition-transform"
              style={{ background: s.color }}
            >
              <div className="absolute -right-10 inset-y-0 w-24 bg-black/20 -skew-x-12" aria-hidden="true" />
              <span className="relative font-display font-black italic text-3xl leading-tight">{s.name}</span>
              <span className="relative mt-3 text-white/85">{s.intro}</span>
              <span className="relative mt-auto pt-4 text-sm font-bold uppercase tracking-wider">Entrar →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
