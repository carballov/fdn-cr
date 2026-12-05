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
  {
    year: "1906",
    era: "inicios",
    club: "Cartaginés",
    title: "Nace el decano",
    text: "El 1.° de julio de 1906 el canadiense William Pirie fundó en Cartago el Club Sport Cartaginés, el equipo más longevo del fútbol nacional.",
    source: { name: "Teletica", url: "https://www.teletica.com/entretenimiento/club-sport-cartagines-el-decano-del-futbol-tico_387601" },
  },
  {
    year: "1919",
    era: "inicios",
    club: "Alajuelense",
    title: "Nace la Liga en el Salón París",
    text: "El 18 de junio de 1919, siete integrantes del club Once de Abril se reunieron en el Salón París de Alajuela y fundaron la Liga Deportiva Alajuelense.",
    source: { name: "La Nación", url: "https://www.nacion.com/puro-deporte/futbol-nacional/un-vistazo-a-100-datos-alrededor-de-alajuelense/MKIWSCZHSZARRON4L4IHBAPYIQ/story/" },
  },
  {
    year: "1935",
    era: "siglo-xx",
    club: "Saprissa",
    title: "Un equipo nacido en una zapatería",
    text: "El 16 de julio de 1935, en la zapatería de Fausto Leiva en barrio Los Ángeles, Roberto «Beto» Fernández impulsó el Deportivo Saprissa, bautizado en honor a Ricardo Saprissa Aymá.",
    source: { name: "Teletica", url: "https://www.teletica.com/entretenimiento/deportivo-saprissa-la-institucion-de-futbol-mas-grande-de-centroamerica_388901" },
  },
  {
    year: "1941",
    era: "siglo-xx",
    club: "Cartaginés",
    title: "El título que abrió la sequía",
    text: "El 12 de enero de 1941, en el viejo Estadio Nacional, el Cartaginés le remontó al Herediano y ganó el campeonato que sería su último hasta 2022.",
    source: { name: "ESPN", url: "https://espndeportes.espn.com/futbol/costa-rica/nota/_/id/7048457/cartagines-como-fue-ultimo-campeonato-primera-division-costa-rica" },
  },
  {
    year: "1942",
    era: "siglo-xx",
    club: "Alajuelense",
    title: "La Liga estrena casa",
    text: "El 18 de enero de 1942 Alajuelense inauguró el Estadio de Alajuela; en 1966 se rebautizó con el nombre de su máxima gloria, Alejandro Morera Soto.",
    source: { name: "La Nación", url: "https://www.nacion.com/puro-deporte/futbol-nacional/alajuelense-esta-de-fiesta-el-estadio-alejandro-morera-soto-cumple-75-anos-este-miercoles/NFROCAUNHRDUDLMQKVOCFKNRNU/story/" },
  },
  {
    year: "1949",
    era: "siglo-xx",
    club: "Saprissa",
    title: "Saprissa llega a Primera",
    text: "En agosto de 1949 Saprissa debutó en la máxima categoría con un triunfo 3-1 sobre La Libertad; Manuel Rodríguez anotó su primer gol en Primera.",
    source: { name: "El Mundo CR", url: "https://elmundo.cr/deportes/el-deportivo-saprissa-celebra-su-88-anos-de-hacer-historia-en-el-futbol/" },
  },
  {
    year: "1952",
    era: "siglo-xx",
    club: "Saprissa",
    title: "La primera corona morada",
    text: "Tres años después de llegar a Primera, Saprissa ganó en 1952 su primer título nacional.",
    source: { name: "La Teja", url: "https://www.lateja.cr/deportes/el-monstruo-si-pudo-con-el-saprissa-se-corona/AXLEFTHXHFHOLBSSIJDZN77HGE/story" },
  },
  {
    year: "1972",
    era: "siglo-xx",
    club: "Saprissa",
    title: "Se abre la Cueva",
    text: "El domingo 27 de agosto de 1972 se inauguró el Estadio Ricardo Saprissa, con un amistoso 1-1 ante el Comunicaciones de Guatemala.",
    source: { name: "La Teja", url: "https://www.lateja.cr/deportes/saprissa-armo-la-fiesta-completa-en-la-celebracion/G27OTZN5SRHDBELKSRUZRN6VPE/story/" },
  },
  {
    year: "1972–1977",
    era: "siglo-xx",
    club: "Saprissa",
    title: "El hexacampeonato",
    text: "Saprissa ganó seis campeonatos seguidos, de 1972 a 1977: la racha más larga del fútbol masculino de Primera División.",
    source: { name: "Diario Extra", url: "https://www.diarioextra.com/noticia/los-seis-titulos-seguidos-del-saprissa/" },
  },
  {
    year: "1986",
    era: "siglo-xx",
    club: "Alajuelense",
    title: "La Liga, reina de Concacaf",
    text: "Alajuelense venció al Transvaal de Surinam en la final y ganó por primera vez la Copa de Campeones de la Concacaf, edición 1986.",
    source: { name: "Wikipedia", url: "https://en.wikipedia.org/wiki/1986_CONCACAF_Champions%27_Cup" },
  },
  {
    year: "1993",
    era: "siglo-xx",
    club: "Saprissa",
    title: "El primer título continental morado",
    text: "Saprissa ganó en 1993 la primera de sus tres Copas de Campeones de la Concacaf; las otras llegaron en 1995 y 2005.",
    source: { name: "Concacaf", url: "https://www.concacaf.com/news/the-champions-cup-history-80-s-90-s" },
  },
  {
    year: "1994",
    era: "siglo-xx",
    club: "Cartaginés",
    title: "Cartago conquista Concacaf",
    text: "El Cartaginés le ganó 3-2 al Atlante de México la final de la Copa de Campeones de la Concacaf 1994, con un penal de Marco Tulio Hidalgo.",
    source: { name: "Concacaf", url: "https://www.concacaf.com/champions-cup/news/the-champions-cup-history-80s-90s" },
  },
  {
    year: "2011",
    era: "moderna",
    title: "Nuevo Estadio Nacional",
    text: "El 26 de marzo de 2011 se inauguró el nuevo Estadio Nacional en La Sabana, con un partido entre Costa Rica y China.",
    source: { name: "El Observador", url: "https://observador.cr/10-anos-de-la-joya-de-la-sabana-un-estadio-que-es-mas-que-un-recinto-de-futbol/" },
  },
  {
    year: "2021",
    era: "moderna",
    club: "Alajuelense",
    title: "Clásico con copa internacional",
    text: "En la final de la Liga Concacaf 2020, jugada en febrero de 2021, Alajuelense le remontó 3-2 a Saprissa y ganó ese torneo por primera vez.",
    source: { name: "TUDN", url: "https://www.tudn.com/futbol/concacaf-league/alajuelense-vence-saprissa-campeon-concacaf-league-2020" },
  },
  {
    year: "2024",
    era: "moderna",
    club: "Alajuelense",
    title: "Las Leonas rompen el récord",
    text: "En 2024 el equipo femenino de Alajuelense ganó su sétimo título consecutivo y superó los seis seguidos del Saprissa masculino de 1972-1977.",
    source: { name: "Delfino", url: "https://delfino.cr/2024/07/por-primera-vez-en-la-historia-un-equipo-de-futbol-gana-siete-titulos-de-manera-consecutiva-en-costa-rica" },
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

// Fuentes que respaldan cada pregunta (las mismas de la línea de tiempo).
const fuente = (title: string) => {
  const m = momentos.find((x) => x.title === title);
  if (!m) throw new Error(`Falta el momento «${title}»`);
  return m.source;
};

export type Nivel = 1 | 2 | 3;
export const NIVELES: Record<Nivel, string> = { 1: "Fácil", 2: "Intermedio", 3: "Difícil" };

export type Pregunta = {
  nivel: Nivel;
  q: string;
  options: string[];
  answer: number;
  why: string;
  source: { name: string; url: string };
};

export const trivia: Pregunta[] = [
  // ——— Nivel 1: fácil ———
  { nivel: 1, q: "¿Qué equipo ganó el primer campeonato nacional, en 1921?", options: ["Herediano", "La Libertad", "Cartaginés", "Alajuelense"], answer: 0, why: "Herediano fue campeón en 1921, el mismo año de su fundación.", source: fuente("Herediano, primer campeón") },
  { nivel: 1, q: "¿En qué lugar quedó Saprissa en el Mundial de Clubes 2005?", options: ["Cuarto", "Tercero", "Subcampeón", "Quinto"], answer: 1, why: "Ganó el tercer lugar al vencer al Al-Ittihad de Arabia Saudita.", source: fuente("Saprissa, tercero del mundo") },
  { nivel: 1, q: "¿En qué año se formó la Liga de Fútbol y se jugó el primer campeonato nacional?", options: ["1901", "1921", "1935", "1949"], answer: 1, why: "La Liga se formó el 13 de junio de 1921.", source: fuente("Nace la liga") },
  { nivel: 1, q: "¿Qué club es el más ganador de la Primera División?", options: ["Alajuelense", "Herediano", "Saprissa", "Cartaginés"], answer: 2, why: "Saprissa suma 40 títulos tras el Clausura 2026.", source: titulos.source },
  { nivel: 1, q: "¿Qué club es conocido como «el decano» del fútbol tico?", options: ["Herediano", "Cartaginés", "La Libertad", "Orión"], answer: 1, why: "El Cartaginés, fundado en 1906, es el club más longevo del fútbol nacional.", source: fuente("Nace el decano") },
  { nivel: 1, q: "¿En honor a quién lleva su nombre el Deportivo Saprissa?", options: ["Roberto Fernández", "Fausto Leiva", "Ricardo Saprissa Aymá", "Alejandro Morera Soto"], answer: 2, why: "El club se bautizó en honor a Ricardo Saprissa Aymá, su padrino deportivo.", source: fuente("Un equipo nacido en una zapatería") },
  { nivel: 1, q: "¿Qué récord logró Saprissa entre 1972 y 1977?", options: ["Seis títulos seguidos", "Invicto seis años", "Seis copas de Concacaf", "Seis goleadores seguidos"], answer: 0, why: "Fue hexacampeón: seis campeonatos nacionales consecutivos.", source: fuente("El hexacampeonato") },
  { nivel: 1, q: "¿Cuántas Copas de Campeones de la Concacaf ha ganado Saprissa?", options: ["Una", "Dos", "Tres", "Cinco"], answer: 2, why: "Las ganó en 1993, 1995 y 2005.", source: fuente("El primer título continental morado") },

  // ——— Nivel 2: intermedio ———
  { nivel: 2, q: "¿Cuántos años esperó el Cartaginés por el título que ganó en 2022?", options: ["50", "65", "81", "100"], answer: 2, why: "Volvió a ser campeón el 6 de julio de 2022, 81 años después de su título anterior.", source: fuente("Se acabó la sequía brumosa") },
  { nivel: 2, q: "¿Con qué título superó Herediano a Alajuelense en el historial?", options: ["Estrella 30", "Estrella 31", "Estrella 32", "Estrella 35"], answer: 2, why: "Con el Clausura 2026 llegó a 32; Alajuelense tiene 31.", source: fuente("La estrella 32") },
  { nivel: 2, q: "¿Cómo fue el primer gol de la historia del campeonato nacional?", options: ["De penal", "De tiro libre", "En autogol", "De cabeza"], answer: 2, why: "El 3 de julio de 1921 el único gol del La Libertad-Gimnástica Limonense fue un autogol.", source: fuente("El primer gol fue un autogol") },
  { nivel: 2, q: "¿Qué club fue el primer tetracampeón del fútbol costarricense?", options: ["Saprissa", "Alajuelense", "Herediano", "La Libertad"], answer: 2, why: "Herediano ganó cuatro títulos seguidos entre 1930 y 1933.", source: fuente("El primer tetracampeón") },
  { nivel: 2, q: "¿A qué equipo venció Saprissa en su debut en el Mundial de Clubes 2005?", options: ["Liverpool", "Al-Ittihad", "Sydney FC", "São Paulo"], answer: 2, why: "Le ganó al Sydney FC; después cayó ante el Liverpool y ganó el tercer lugar.", source: fuente("Saprissa, tercero del mundo") },
  { nivel: 2, q: "¿Quién anotó el gol que le dio el título al Cartaginés en 2022?", options: ["Marcel Hernández", "Arturo Campos", "Michael Barrantes", "Jeikel Venegas"], answer: 1, why: "Arturo Campos marcó en los tiempos extra en el Morera Soto.", source: fuente("Se acabó la sequía brumosa") },
  { nivel: 2, q: "¿En qué año se fundó el Club Sport Cartaginés?", options: ["1899", "1906", "1921", "1935"], answer: 1, why: "Lo fundó William Pirie el 1.° de julio de 1906.", source: fuente("Nace el decano") },
  { nivel: 2, q: "¿En qué año nació la Liga Deportiva Alajuelense?", options: ["1906", "1912", "1919", "1925"], answer: 2, why: "Se fundó el 18 de junio de 1919.", source: fuente("Nace la Liga en el Salón París") },
  { nivel: 2, q: "¿Dónde se gestó el Deportivo Saprissa en 1935?", options: ["En una escuela", "En una zapatería", "En una pulpería", "En una iglesia"], answer: 1, why: "Nació en la zapatería de Fausto Leiva, en barrio Los Ángeles de San José.", source: fuente("Un equipo nacido en una zapatería") },
  { nivel: 2, q: "¿En qué año ganó Saprissa su primer título nacional?", options: ["1949", "1952", "1961", "1972"], answer: 1, why: "Fue campeón por primera vez en 1952.", source: fuente("La primera corona morada") },
  { nivel: 2, q: "¿En qué año se inauguró el Estadio Ricardo Saprissa?", options: ["1965", "1969", "1972", "1977"], answer: 2, why: "Se inauguró el 27 de agosto de 1972.", source: fuente("Se abre la Cueva") },
  { nivel: 2, q: "¿Cómo se llamaba el estadio de Alajuelense cuando se inauguró en 1942?", options: ["Estadio de Alajuela", "Estadio Rojinegro", "Estadio Llano Grande", "Estadio Once de Abril"], answer: 0, why: "Se llamó Estadio de Alajuela hasta 1966, cuando tomó el nombre de Alejandro Morera Soto.", source: fuente("La Liga estrena casa") },
  { nivel: 2, q: "¿Contra qué selección se inauguró el nuevo Estadio Nacional en 2011?", options: ["Argentina", "México", "China", "Estados Unidos"], answer: 2, why: "Se inauguró el 26 de marzo de 2011 con un partido ante China.", source: fuente("Nuevo Estadio Nacional") },
  { nivel: 2, q: "¿A qué rival venció Alajuelense en la final de la Liga Concacaf 2020?", options: ["Herediano", "Saprissa", "Olimpia", "Motagua"], answer: 1, why: "Le remontó 3-2 a Saprissa en el Morera Soto.", source: fuente("Clásico con copa internacional") },
  { nivel: 2, q: "¿Qué récord logró el equipo femenino de Alajuelense en 2024?", options: ["Siete títulos seguidos", "Cien partidos invicto", "Diez títulos en total", "Cinco copas internacionales"], answer: 0, why: "Ganó su sétimo título consecutivo y superó los seis seguidos del Saprissa masculino.", source: fuente("Las Leonas rompen el récord") },

  // ——— Nivel 3: difícil ———
  { nivel: 3, q: "¿Quién ganó el primer partido oficial del campeonato, en 1921?", options: ["Herediano", "Cartaginés", "La Libertad", "Gimnástica Limonense"], answer: 2, why: "La Libertad venció 1-0 a la Gimnástica Limonense en La Sabana.", source: fuente("El primer gol fue un autogol") },
  { nivel: 3, q: "¿En qué año ganó el Cartaginés su primer título nacional?", options: ["1921", "1923", "1940", "2022"], answer: 1, why: "Subcampeón en 1921, fue campeón por primera vez en 1923.", source: fuente("La primera del Cartaginés") },
  { nivel: 3, q: "¿Cómo se llamaba el estadio de Limón cuando se inauguró en 1964?", options: ["Plaza Iglesias", "Estadio Caribe", "Plaza Víquez", "Estadio Limonense"], answer: 0, why: "Nació como Plaza Iglesias y después tomó el nombre de Juan Gobán.", source: fuente("Limón estrena estadio") },
  { nivel: 3, q: "¿Cuántos títulos nacionales tiene La Libertad?", options: ["2", "4", "6", "9"], answer: 2, why: "La Libertad tiene 6 títulos; es el cuarto club con más campeonatos.", source: titulos.source },
  { nivel: 3, q: "¿En qué lugar de Alajuela se fundó la Liga Deportiva Alajuelense?", options: ["El Salón París", "La Catedral", "El Parque del Llano", "El Teatro Municipal"], answer: 0, why: "Siete integrantes del Once de Abril se reunieron en el Salón París.", source: fuente("Nace la Liga en el Salón París") },
  { nivel: 3, q: "¿A qué equipo venció Saprissa en su debut en Primera División, en 1949?", options: ["Herediano", "La Libertad", "Orión", "Cartaginés"], answer: 1, why: "Le ganó 3-1 a La Libertad; Manuel Rodríguez anotó el primer gol morado en Primera.", source: fuente("Saprissa llega a Primera") },
  { nivel: 3, q: "¿Contra qué club se jugó el primer partido en el Estadio Ricardo Saprissa?", options: ["Alajuelense", "Comunicaciones", "Olimpia", "Herediano"], answer: 1, why: "Fue un amistoso 1-1 ante el Comunicaciones de Guatemala, el 27 de agosto de 1972.", source: fuente("Se abre la Cueva") },
  { nivel: 3, q: "¿Contra qué club ganó Alajuelense su primera Copa de Campeones de la Concacaf?", options: ["América", "Transvaal", "Olimpia", "Pachuca"], answer: 1, why: "Venció al Transvaal de Surinam en la final de la edición 1986.", source: fuente("La Liga, reina de Concacaf") },
  { nivel: 3, q: "¿A qué club mexicano venció el Cartaginés en la final de la Concacaf 1994?", options: ["América", "Cruz Azul", "Atlante", "Pumas"], answer: 2, why: "Le ganó 3-2 al Atlante, con un penal de Marco Tulio Hidalgo.", source: fuente("Cartago conquista Concacaf") },
  { nivel: 3, q: "¿Contra qué equipo ganó el Cartaginés el título de 1941, el último antes de su larga sequía?", options: ["Alajuelense", "Herediano", "La Libertad", "Orión"], answer: 1, why: "El 12 de enero de 1941 le remontó al Herediano en el viejo Estadio Nacional.", source: fuente("El título que abrió la sequía") },
  { nivel: 3, q: "¿Quién fundó el Club Sport Cartaginés?", options: ["William Pirie", "Ricardo Saprissa", "Roberto Fernández", "Alejandro Morera"], answer: 0, why: "Lo fundó el canadiense William Pirie en 1906.", source: fuente("Nace el decano") },
];
