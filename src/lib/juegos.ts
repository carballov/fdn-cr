// Catálogo de la sección Juegos FDN.
export type Juego = { slug: string; nombre: string; resumen: string; nuevo?: boolean };

export const juegos: Juego[] = [
  { slug: "reto-diario", nombre: "Reto diario", resumen: "Una pregunta al día, la misma para todos. Mantenga la racha y comparta su resultado.", nuevo: true },
  { slug: "trivia", nombre: "Trivia por niveles", resumen: "Fácil, intermedio y difícil: acierte 3 de 5 para subir de nivel." },
  { slug: "quien-soy", nombre: "¿Quién soy?", resumen: "Adivine el club o el estadio con pistas. Menos pistas, más puntos.", nuevo: true },
  { slug: "ordene-la-historia", nombre: "Ordene la historia", resumen: "Ponga los momentos de la Liga Tica en orden, de 3 hasta 7 momentos." },
  { slug: "cual-paso-primero", nombre: "¿Cuál pasó primero?", resumen: "Dos momentos frente a frente: toque el más antiguo. Cada acierto los acerca más.", nuevo: true },
  { slug: "campeones", nombre: "El campeón de ese año", resumen: "¿Quién fue campeón? Del torneo más reciente al de 1921.", nuevo: true },
  { slug: "pronostico", nombre: "Pronóstico de la jornada", resumen: "Marque quién gana cada partido de la Liga Tica y sume puntos con los resultados reales.", nuevo: true },
];

export const getJuego = (slug: string) => juegos.find((j) => j.slug === slug);
