// Configuración central del sitio. Todo lo marcado como PENDIENTE
// se reemplaza aquí cuando el cliente envíe el dato.

export const PENDIENTE = (dato: string) => `PENDIENTE: ${dato}`;

export type Person = {
  slug: string;
  name: string;
  role: string;
  bio: string[];
  bioIsDraft: boolean; // true = bio propuesta, falta aprobación
  photo: string | null;
  instagram: { handle: string; url: string } | null;
};

export const team: Person[] = [
  {
    slug: "gabriel-sarceno",
    name: "Gabriel Sarceño",
    role: "Fundador y periodista",
    bio: [
      "Estudiante avanzado de Periodismo en la Universidad Latina de Costa Rica. Fundó FDN Costa Rica en octubre de 2026 junto a Isaac Vargas.",
      "Cubre la Liga Tica, el fútbol europeo y las selecciones. Es fanático del fútbol internacional fuera de los focos: la Liga MX, el fútbol griego y las segundas divisiones. Sus referentes en el periodismo deportivo son el Dr. García y Christian Martinoli.",
    ],
    bioIsDraft: true,
    photo: null, // PENDIENTE: confirmar cuál foto es
    instagram: { handle: "@sarceno_periodista", url: "https://www.instagram.com/sarceno_periodista/" },
  },
  {
    slug: "isaac-vargas",
    name: "Isaac Vargas",
    role: "Cofundador y periodista",
    bio: [
      "Estudiante avanzado de Periodismo y cofundador de FDN Costa Rica.",
      "Cubre la Liga Tica, el fútbol europeo y las selecciones.",
    ],
    bioIsDraft: true,
    photo: null, // PENDIENTE: foto
    instagram: { handle: "@isaac.vh_periodista", url: "https://www.instagram.com/isaac.vh_periodista/" },
  },
];

export const site = {
  name: "FDN Costa Rica",
  shortName: "FDN",
  tagline: "Fútbol • Debate • Noticias",
  description:
    "FDN Costa Rica: noticias verificadas, análisis y debate sobre la Liga Tica, el fútbol europeo y las selecciones.",
  mission:
    "Informar con información verificada sobre todas las noticias del fútbol nacional e internacional.",
  founded: "2026-10-20",
  coverage: "Liga Tica, fútbol europeo y selecciones",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  locale: "es_CR",
  email: "futboldebateynoticias@gmail.com",
  phone: "+506 7219 8165",
  whatsapp: "50672198165",
  // Autor por defecto de las publicaciones.
  author: { name: "Gabriel Sarceño" },
  socials: [
    { name: "Instagram", handle: "@fdn_cr", url: "https://www.instagram.com/fdn_cr/" },
    { name: "TikTok", handle: "@fdn_cr", url: "https://www.tiktok.com/@fdn_cr" },
    { name: "YouTube", handle: "@FDN_CR", url: "https://www.youtube.com/@FDN_CR" },
    { name: "X", handle: "@FDN_CR", url: "https://x.com/FDN_CR" },
    // PENDIENTE: enlace exacto de la página de Facebook
    { name: "Facebook", handle: "FDN Costa Rica", url: null as string | null },
  ],
};

export type Social = (typeof site.socials)[number];
