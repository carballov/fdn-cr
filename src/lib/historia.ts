// Momentos y datos históricos de la Liga Tica. Cada dato lleva su fuente.
export type Momento = {
  year: string;
  era: "inicios" | "siglo-xx" | "moderna";
  title: string;
  text: string;
  club?: string;
  source: { name: string; url: string };
};

export const momentos: Momento[] = [
  {
    year: "1921",
    era: "inicios",
    title: "Nace la liga",
    text: "El 13 de junio de 1921 se forma la Liga de Fútbol y se organiza el primer campeonato nacional.",
    source: { name: "RSSSF", url: "https://rsssf.org/tablesc/cos21.html" },
  },
  {
    year: "1921",
    era: "inicios",
    title: "El primer gol fue un autogol",
    text: "El 3 de julio de 1921, en La Sabana, La Libertad venció 1-0 a la Gimnástica Limonense en el primer partido oficial del campeonato.",
    source: { name: "Diario Extra", url: "https://www.diarioextra.com/noticia/el-primero-del-apertura-2022-es-un-autogol-como-en-1921/" },
  },
  {
    year: "1921",
    era: "inicios",
    club: "Herediano",
    title: "Herediano, primer campeón",
    text: "Fundado el 12 de junio de 1921, el Herediano ganó el primer campeonato nacional en su mismo año de fundación.",
    source: { name: "Teletica", url: "https://www.teletica.com/club-sport-herediano/herediano-festeja-por-todo-lo-alto-sus-104-anos-de-historia_386489" },
  },
  {
    year: "1923",
    era: "inicios",
    club: "Cartaginés",
    title: "La primera del Cartaginés",
    text: "Subcampeón en 1921, el Cartaginés, decano del fútbol tico, ganó su primer título nacional en 1923.",
    source: { name: "Teletica", url: "https://www.teletica.com/65-aniversario/club-sport-cartagines-el-decano-del-futbol-tico_387601" },
  },
  {
    year: "1930–1933",
    era: "siglo-xx",
    club: "Herediano",
    title: "El primer tetracampeón",
    text: "Herediano fue el primer bicampeón (1921-1922), el primer tricampeón y el primer tetracampeón (1930-1933) del fútbol costarricense.",
    source: { name: "CRHoy", url: "https://crhoy.com/deportes/herediano-escribe-su-nombre-en-la-historia-de-campeones-invictos/" },
  },
  {
    year: "1964",
    era: "siglo-xx",
    title: "Limón estrena estadio",
    text: "El estadio de Limón se inauguró en 1964 como Plaza Iglesias; luego tomó el nombre de Juan Gobán, figura pionera del deporte caribeño.",
    source: { name: "Teletica", url: "https://www.teletica.com/cultura/la-historia-de-juan-goban-uno-de-los-primeros-grandes-atletas-de-limon_416459" },
  },
  {
    year: "2005",
    era: "moderna",
    club: "Saprissa",
    title: "Saprissa, tercero del mundo",
    text: "Campeón de Concacaf, Saprissa fue el primer club centroamericano en un Mundial de Clubes: venció al Sydney FC, cayó ante el Liverpool y ganó el tercer lugar ante el Al-Ittihad.",
    source: { name: "Teletica", url: "https://www.teletica.com/amp/deportivo-saprissa/christian-bolanos-se-retira-18-anos-de-su-gol-mas-importante_348957" },
  },
  {
    year: "2022",
    era: "moderna",
    club: "Cartaginés",
    title: "Se acabó la sequía brumosa",
    text: "El 6 de julio de 2022, con un gol de Arturo Campos en tiempos extra en el Morera Soto, el Cartaginés volvió a ser campeón tras 81 años.",
    source: { name: "Teletica", url: "https://www.teletica.com/club-sport-cartagines/acabo-la-espera-81-anos-despues-cartagines-es-campeon-nacional_315043" },
  },
  {
    year: "2026",
    era: "moderna",
    club: "Herediano",
    title: "La estrella 32",
    text: "Herediano ganó el Clausura 2026 ante Saprissa, llegó a 32 títulos y superó a Alajuelense como segundo club más ganador.",
    source: { name: "Claro Sports", url: "https://www.clarosports.com/centroamerica/futbol-cenam/herediano-alcanza-los-32-titulos-y-supera-a-alajuelense/" },
  },
];

export const titulos = {
  note: "Títulos nacionales de Primera División tras el Clausura 2026.",
  source: { name: "Claro Sports y Teletica", url: "https://www.teletica.com/club-sport-herediano/herediano-cierra-con-un-titulo-un-clausura-para-el-recuerdo_408646" },
  clubs: [
    { club: "Saprissa", titles: 40, color: "#5b2a86" },
    { club: "Herediano", titles: 32, color: "#d4a017" },
    { club: "Alajuelense", titles: 31, color: "#c8102e" },
    { club: "La Libertad", titles: 6, color: "#6b7280" },
    { club: "Cartaginés", titles: 4, color: "#1d4ed8" },
    { club: "Orión", titles: 2, color: "#9ca3af" },
  ],
};

export const trivia = [
  {
    q: "¿Qué equipo ganó el primer campeonato nacional, en 1921?",
    options: ["Herediano", "La Libertad", "Cartaginés", "Alajuelense"],
    answer: 0,
    why: "Herediano fue campeón en 1921, el mismo año de su fundación.",
  },
  {
    q: "¿En qué lugar quedó Saprissa en el Mundial de Clubes 2005?",
    options: ["Cuarto", "Tercero", "Subcampeón", "Quinto"],
    answer: 1,
    why: "Saprissa ganó el tercer lugar al vencer al Al-Ittihad de Arabia Saudita.",
  },
  {
    q: "¿Cuántos años esperó el Cartaginés por el título que ganó en 2022?",
    options: ["50", "65", "81", "100"],
    answer: 2,
    why: "Su título anterior se cerró en enero de 1941: fueron 81 años de espera.",
  },
  {
    q: "¿Con qué título superó Herediano a Alajuelense en el historial?",
    options: ["Estrella 30", "Estrella 31", "Estrella 32", "Estrella 35"],
    answer: 2,
    why: "Con el Clausura 2026 llegó a 32; Alajuelense tiene 31.",
  },
];
