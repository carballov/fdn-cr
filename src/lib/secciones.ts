// Secciones de "Más fútbol": comparten estructura (notas por categoría y videos por etiqueta).
export type Seccion = {
  slug: string;
  name: string;
  short: string;
  categorySlug: string;
  tagSlug: string;
  intro: string;
  color: string;
  note?: string;
  categorias?: { slug: string; name: string; tagSlug: string }[];
};

// Categorías formativas que cubre FDN: de la U-12 a la U-20, sin la U-18.
const EDADES = [12, 13, 14, 15, 16, 17, 19, 20];

export const secciones: Seccion[] = [
  {
    slug: "ascenso",
    name: "Liga de Ascenso",
    short: "Ascenso",
    categorySlug: "ascenso",
    tagSlug: "ascenso",
    intro: "La pelea por subir a Primera: crónicas, entrevistas y videos desde las canchas del ascenso costarricense.",
    color: "#1d2b6b",
  },
  {
    slug: "juveniles",
    name: "Juveniles",
    short: "Juveniles",
    categorySlug: "juveniles",
    tagSlug: "juveniles",
    intro: "El futuro del fútbol tico: cobertura de las categorías formativas, de la U-12 a la U-20.",
    color: "#0f766e",
    categorias: EDADES.map((n) => ({ slug: `u${n}`, name: `U-${n}`, tagSlug: `juveniles-u${n}` })),
    note: "En esta sección cubrimos a jugadores menores de edad. Solo publicamos su nombre, imagen o entrevistas con el permiso de sus padres, madres o encargados, o del club, y nunca datos personales como su colegio o domicilio.",
  },
  {
    slug: "femenino",
    name: "Fútbol femenino",
    short: "Femenino",
    categorySlug: "femenino",
    tagSlug: "femenino",
    intro: "La Primera División femenina de Costa Rica: partidos, protagonistas y debate.",
    color: "#9d174d",
  },
];

// Menú: "Más fútbol" agrupa ascenso y juveniles; el femenino tiene su propia entrada.
export const masFutbolMenu = secciones.filter((s) => s.slug !== "femenino");
export const femenino = secciones.find((s) => s.slug === "femenino")!;

export const getSeccion = (slug: string) => secciones.find((s) => s.slug === slug) ?? null;
