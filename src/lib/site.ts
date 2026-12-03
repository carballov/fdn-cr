// Configuración central del sitio. Todo lo marcado como PENDIENTE
// se reemplaza aquí cuando el cliente envíe el dato.

export const PENDIENTE = (dato: string) => `PENDIENTE: ${dato}`;

export const site = {
  name: "FDN Costa Rica",
  shortName: "FDN",
  tagline: "Fútbol • Debate • Noticias",
  description:
    "FDN Costa Rica: noticias, análisis y debate sobre la Liga Tica y el fútbol costarricense, por Gabriel Sarceño.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  locale: "es_CR",
  author: {
    name: "Gabriel Sarceño",
    fullName: "Gabriel Enrique Sarceño Herrera",
    role: "Periodista",
    // PROPUESTA de bio: el cliente debe revisarla y aprobarla.
    bio: [
      "Gabriel Sarceño es estudiante de Periodismo en la Universidad Latina de Costa Rica.",
      "En FDN Costa Rica cubre la Liga Tica y la actualidad del fútbol nacional con noticias, análisis y espacios de debate, tanto en este sitio como en redes sociales.",
    ],
    bioIsDraft: true,
    photo: null as string | null, // PENDIENTE: foto profesional
    email: null as string | null, // PENDIENTE: correo de contacto
    phone: null as string | null, // PENDIENTE: teléfono / WhatsApp
  },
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
