import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSeccion, secciones } from "@/lib/secciones";
import { SeccionView } from "@/components/SeccionView";

export const revalidate = 300;

export async function generateStaticParams() {
  return secciones.map((s) => ({ seccion: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/mas-futbol/[seccion]">): Promise<Metadata> {
  const { seccion } = await params;
  const s = getSeccion(seccion);
  if (!s) return { title: "Sección no encontrada" };
  return { title: s.name, description: s.intro, alternates: { canonical: `/mas-futbol/${s.slug}` } };
}

export default async function Seccion({ params }: PageProps<"/mas-futbol/[seccion]">) {
  const { seccion } = await params;
  const s = getSeccion(seccion);
  if (!s) notFound();
  return <SeccionView s={s} />;
}
