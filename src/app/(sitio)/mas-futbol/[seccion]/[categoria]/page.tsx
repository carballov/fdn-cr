import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSeccion, secciones } from "@/lib/secciones";
import { SeccionView } from "@/components/SeccionView";

export const revalidate = 300;

export async function generateStaticParams() {
  return secciones.flatMap((s) => (s.categorias ?? []).map((c) => ({ seccion: s.slug, categoria: c.slug })));
}

function find(seccion: string, categoria: string) {
  const s = getSeccion(seccion);
  const c = s?.categorias?.find((x) => x.slug === categoria);
  return s && c ? { s, c } : null;
}

export async function generateMetadata({ params }: PageProps<"/mas-futbol/[seccion]/[categoria]">): Promise<Metadata> {
  const { seccion, categoria } = await params;
  const f = find(seccion, categoria);
  if (!f) return { title: "Sección no encontrada" };
  return {
    title: `${f.s.name} ${f.c.name}`,
    description: `Cobertura de la categoría ${f.c.name} del fútbol formativo costarricense en FDN Costa Rica.`,
    alternates: { canonical: `/mas-futbol/${f.s.slug}/${f.c.slug}` },
  };
}

export default async function Categoria({ params }: PageProps<"/mas-futbol/[seccion]/[categoria]">) {
  const { seccion, categoria } = await params;
  const f = find(seccion, categoria);
  if (!f) notFound();
  return <SeccionView s={f.s} categoria={f.c.slug} />;
}
