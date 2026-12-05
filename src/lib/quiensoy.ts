// 43. ¿Quién soy? Cada pista sale de un momento con fuente en la línea de tiempo o de la tabla de títulos.
// Las pistas van de la más difícil a la más fácil.
import { momentos, titulos } from "./historia";

const fuente = (title: string) => {
  const m = momentos.find((x) => x.title === title);
  if (!m) throw new Error(`Falta el momento «${title}»`);
  return m.source;
};

export type Ficha = {
  nombre: string;
  tipo: "club" | "estadio";
  pistas: string[];
  fuentes: { name: string; url: string }[];
};

export const fichas: Ficha[] = [
  {
    nombre: "Herediano",
    tipo: "club",
    pistas: [
      "Gané cuatro campeonatos seguidos entre 1930 y 1933: el primer tetracampeonato del país.",
      "En 2026 llegué a 32 títulos y superé a Alajuelense en el historial.",
      "Me fundaron el 12 de junio de 1921.",
      "Fui el primer campeón nacional, en 1921.",
    ],
    fuentes: [fuente("El primer tetracampeón"), fuente("La estrella 32"), fuente("Herediano, primer campeón")],
  },
  {
    nombre: "Cartaginés",
    tipo: "club",
    pistas: [
      "Gané la Copa de Campeones de la Concacaf 1994 ante el Atlante de México.",
      "Esperé 81 años por un título que llegó en 2022.",
      "Me fundó el canadiense William Pirie en 1906.",
      "Me dicen «el decano» del fútbol tico.",
    ],
    fuentes: [fuente("Cartago conquista Concacaf"), fuente("Se acabó la sequía brumosa"), fuente("Nace el decano")],
  },
  {
    nombre: "Alajuelense",
    tipo: "club",
    pistas: [
      "En la Copa de Campeones de la Concacaf 1986 le gané la final al Transvaal de Surinam.",
      "Mi equipo femenino ganó siete títulos seguidos.",
      "Nací en el Salón París, en 1919.",
      "Juego en el estadio que lleva el nombre de Alejandro Morera Soto.",
    ],
    fuentes: [fuente("La Liga, reina de Concacaf"), fuente("Las Leonas rompen el récord"), fuente("Nace la Liga en el Salón París"), fuente("La Liga estrena casa")],
  },
  {
    nombre: "Saprissa",
    tipo: "club",
    pistas: [
      "Debuté en Primera División en 1949 ganándole 3-1 a La Libertad.",
      "Fui tercero en el Mundial de Clubes 2005.",
      "Nací en una zapatería de barrio Los Ángeles, en 1935.",
      "Soy el club con más títulos nacionales: 40.",
    ],
    fuentes: [fuente("Saprissa llega a Primera"), fuente("Saprissa, tercero del mundo"), fuente("Un equipo nacido en una zapatería"), titulos.source],
  },
  {
    nombre: "La Libertad",
    tipo: "club",
    pistas: [
      "Fui el rival de Saprissa en su debut en Primera, en 1949.",
      "Tengo 6 títulos nacionales.",
      "Gané el primer partido oficial del campeonato, en 1921.",
      "Ese primer triunfo fue 1-0 ante la Gimnástica Limonense, con un autogol.",
    ],
    fuentes: [fuente("Saprissa llega a Primera"), titulos.source, fuente("El primer gol fue un autogol")],
  },
  {
    nombre: "Estadio Ricardo Saprissa",
    tipo: "estadio",
    pistas: [
      "Me inauguraron un domingo de agosto de 1972.",
      "Mi primer partido fue un 1-1 ante el Comunicaciones de Guatemala.",
      "Llevo el nombre de Ricardo Saprissa Aymá.",
      "Me dicen «la Cueva».",
    ],
    fuentes: [fuente("Se abre la Cueva"), fuente("Un equipo nacido en una zapatería")],
  },
  {
    nombre: "Estadio Alejandro Morera Soto",
    tipo: "estadio",
    pistas: [
      "Me inauguraron el 18 de enero de 1942.",
      "Primero me llamé Estadio de Alajuela.",
      "En 1966 me pusieron el nombre de la máxima gloria de Alajuelense.",
      "Soy la casa de la Liga en Alajuela.",
    ],
    fuentes: [fuente("La Liga estrena casa")],
  },
  {
    nombre: "Estadio Juan Gobán",
    tipo: "estadio",
    pistas: [
      "Me inauguraron en 1964.",
      "Nací con el nombre de Plaza Iglesias.",
      "Llevo el nombre de una figura pionera del deporte caribeño.",
      "Estoy en Limón.",
    ],
    fuentes: [fuente("Limón estrena estadio")],
  },
  {
    nombre: "Estadio Nacional",
    tipo: "estadio",
    pistas: [
      "Soy el más nuevo de los estadios de este juego.",
      "Mi primer partido fue Costa Rica contra China.",
      "Me inauguraron el 26 de marzo de 2011.",
      "Estoy en La Sabana.",
    ],
    fuentes: [fuente("Nuevo Estadio Nacional")],
  },
];
