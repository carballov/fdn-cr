// 45. El campeón de ese año. Solo se incluyen los campeonatos en los que dos fuentes coinciden:
// - Hasta 2000: RSSSF y la lista histórica de ESPN (se excluyeron 1943, 1986/87, 1987/88 y 1989/90 por no coincidir).
// - Desde 2002/03: RSSSF y el archivo de Soccerway (se excluyeron 2000/01, 2001/02 y 2021/22).
// En las temporadas con Apertura y Clausura se pregunta qué club fue campeón en esa temporada.
export const FUENTES_CAMPEONES = [
  { name: "RSSSF", url: "https://rsssf.org/tablesc/coschamp.html" },
  { name: "ESPN", url: "https://espndeportes.espn.com/futbol/noticias/campcr.html" },
  { name: "Soccerway", url: "https://us.soccerway.com/costa-rica/primera-division/archive" },
];

export type Campeonato = { label: string; campeones: string[]; anio: number; corto: boolean };

const antiguos: [string, string][] = [["1921", "Herediano"], ["1922", "Herediano"], ["1923", "Cartaginés"], ["1924", "Herediano"], ["1925", "La Libertad"], ["1926", "La Libertad"], ["1927", "Herediano"], ["1928", "Alajuelense"], ["1929", "La Libertad"], ["1930", "Herediano"], ["1931", "Herediano"], ["1932", "Herediano"], ["1933", "Herediano"], ["1934", "La Libertad"], ["1935", "Herediano"], ["1936", "Cartaginés"], ["1937", "Herediano"], ["1938", "Orión"], ["1939", "Alajuelense"], ["1940", "Cartaginés"], ["1941", "Alajuelense"], ["1942", "La Libertad"], ["1944", "Orión"], ["1945", "Alajuelense"], ["1946", "La Libertad"], ["1947", "Herediano"], ["1948", "Herediano"], ["1949", "Alajuelense"], ["1950", "Alajuelense"], ["1951", "Herediano"], ["1952", "Saprissa"], ["1953", "Saprissa"], ["1955", "Herediano"], ["1957", "Saprissa"], ["1958", "Alajuelense"], ["1959", "Alajuelense"], ["1960", "Alajuelense"], ["1962", "Saprissa"], ["1963", "Uruguay"], ["1964", "Saprissa"], ["1965", "Saprissa"], ["1966", "Alajuelense"], ["1967", "Saprissa"], ["1968", "Saprissa"], ["1969", "Saprissa"], ["1970", "Alajuelense"], ["1971", "Alajuelense"], ["1972", "Saprissa"], ["1973", "Saprissa"], ["1974", "Saprissa"], ["1975", "Saprissa"], ["1976", "Saprissa"], ["1977", "Saprissa"], ["1978", "Herediano"], ["1979", "Herediano"], ["1980", "Alajuelense"], ["1981", "Herediano"], ["1982", "Saprissa"], ["1983", "Alajuelense"], ["1984", "Alajuelense"], ["1985", "Herediano"], ["1988/89", "Saprissa"], ["1990/91", "Alajuelense"], ["1991/92", "Alajuelense"], ["1992/93", "Herediano"], ["1993/94", "Saprissa"], ["1994/95", "Saprissa"], ["1995/96", "Alajuelense"], ["1996/97", "Alajuelense"], ["1997/98", "Saprissa"], ["1998/99", "Saprissa"], ["1999/00", "Alajuelense"]];
const cortos: [string, string[]][] = [["2002/03", ["Alajuelense"]], ["2003/04", ["Saprissa"]], ["2004/05", ["Alajuelense"]], ["2005/06", ["Saprissa"]], ["2006/07", ["Saprissa"]], ["2007/08", ["Saprissa"]], ["2008/09", ["Saprissa", "Liberia"]], ["2009/10", ["Brujas", "Saprissa"]], ["2010/11", ["Alajuelense"]], ["2011/12", ["Alajuelense", "Herediano"]], ["2012/13", ["Alajuelense", "Herediano"]], ["2013/14", ["Alajuelense", "Saprissa"]], ["2014/15", ["Saprissa", "Herediano"]], ["2015/16", ["Saprissa", "Herediano"]], ["2016/17", ["Saprissa", "Herediano"]], ["2017/18", ["Pérez Zeledón", "Saprissa"]], ["2018/19", ["Herediano", "San Carlos"]], ["2019/20", ["Herediano", "Saprissa"]], ["2020/21", ["Alajuelense", "Saprissa"]], ["2022/23", ["Saprissa"]], ["2023/24", ["Saprissa"]], ["2024/25", ["Herediano"]]];

export const campeonatos: Campeonato[] = [
  ...antiguos.map(([label, c]) => ({ label, campeones: [c], anio: Number(label.slice(0, 4)) + (label.includes("/") ? 1 : 0), corto: false })),
  ...cortos.map(([label, cs]) => ({ label, campeones: cs, anio: Number(label.slice(0, 4)) + 1, corto: Number(label.slice(0, 4)) >= 2007 })),
];

// Clubes que sirven de opciones incorrectas según la época.
export const CLUBES_EPOCA = {
  antigua: ["Herediano", "Alajuelense", "Cartaginés", "La Libertad", "Orión", "Saprissa"],
  media: ["Saprissa", "Alajuelense", "Herediano", "Cartaginés", "Municipal Puntarenas"],
  reciente: ["Saprissa", "Alajuelense", "Herediano", "Cartaginés", "San Carlos", "Pérez Zeledón"],
};
