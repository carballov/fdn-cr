// Configuración central del sitio. Todo lo marcado como PENDIENTE
// se reemplaza aquí cuando el cliente envíe el dato.

export const PENDIENTE = (dato: string) => `PENDIENTE: ${dato}`;

export const site = {
  name: "FDN Costa Rica",
  shortName: "FDN",
  tagline: "Fútbol • Debate • Noticias",
  description:
    "FDN Costa Rica: noticias verificadas, análisis y debate sobre la Liga Tica, el fútbol europeo y las selecciones.",
  mission:
    "Informar con información verificada sobre todas las noticias del fútbol nacional e internacional.",
  founded: "2026-10-20",
  coverage: "Liga Tica, Liga de Ascenso, juveniles, fútbol femenino, fútbol europeo y selecciones",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  locale: "es_CR",
  email: "futboldebateynoticias@gmail.com",
  phone: "+506 7219 8165",
  whatsapp: "50672198165",
  // 27. Canal de WhatsApp de FDN: pegar aquí el enlace cuando lo creen (https://whatsapp.com/channel/...).
  whatsappChannel: null as string | null,
  // Autor por defecto de las publicaciones.
  author: { name: "Gabriel Sarceño" },
  socials: [
    { name: "Instagram", handle: "@fdn_cr", url: "https://www.instagram.com/fdn_cr/" },
    { name: "TikTok", handle: "@fdn_cr", url: "https://www.tiktok.com/@fdn_cr" },
    { name: "YouTube", handle: "@FDN_CR", url: "https://www.youtube.com/@FDN_CR" },
    { name: "X", handle: "@FDN_CR", url: "https://x.com/FDN_CR" },
    { name: "Facebook", handle: "FDN Costa Rica", url: "https://www.facebook.com/share/1G5o7JmgjP/" as string | null },
  ],
};

// Patrocinadores actuales. url null = no tienen redes; se contactan por WhatsApp.
export const sponsors: {
  logo: string;
  width: number;
  height: number;
  brands: { name: string; url: string | null }[];
  phone: string | null;
}[] = [
  {
    logo: "/img/patrocinadores/hsf.webp",
    width: 800,
    height: 444,
    brands: [{ name: "HSF Logística de Exportación", url: null }],
    phone: "+506 8831 1883",
  },
  {
    logo: "/img/patrocinadores/gonzalez.webp",
    width: 936,
    height: 290,
    brands: [
      { name: "Multiservicios González", url: null },
      { name: "Top Security González", url: "https://www.instagram.com/topsecuritygonzalez/" },
    ],
    phone: "+506 6380 6727",
  },
];
export const sponsorNames = sponsors.flatMap((s) => s.brands.map((b) => b.name));

// Textos editoriales PROPUESTOS: el equipo debe revisarlos y aprobarlos.
// "Nuestra historia" (Sobre FDN): se llena con las respuestas de Gabriel e Isaac.
// Cada elemento es un párrafo; mientras esté vacío se muestra como pendiente.
export const historia: string[] = [];

export const editorial = {
  isDraft: true,
  line:
    "FDN Costa Rica es un medio digital independiente dedicado al fútbol. Combinamos tres formatos: noticias, para informar lo que pasa; análisis, para explicarlo; y debate, para abrir la conversación con nuestra audiencia. Separamos siempre la información de la opinión: las piezas de opinión y debate se identifican como tales.",
  principles: [
    "Verificamos los datos antes de publicar y citamos nuestras fuentes cuando es posible.",
    "Distinguimos con claridad entre noticia, análisis y opinión.",
    "Damos espacio a todas las aficiones y tratamos con respeto a jugadores, cuerpos técnicos, árbitros y aficionados.",
    "No publicamos rumores como hechos. Si una información no está confirmada, lo decimos.",
    "El contenido patrocinado se identifica como tal y no condiciona nuestra cobertura.",
    "Protegemos a los menores de edad: en las ligas juveniles solo publicamos nombres, imágenes o entrevistas de jugadores menores con permiso de sus padres, madres o encargados, o del club, y nunca datos personales como su colegio o domicilio.",
  ],
  corrections:
    "Si cometemos un error, lo corregimos lo antes posible y lo indicamos al final de la publicación con la fecha de la corrección. Para reportar un error, escríbanos al correo o por el formulario de contacto.",
};

export type Social = (typeof site.socials)[number];
