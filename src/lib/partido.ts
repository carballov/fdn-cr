// 57–60. Ficha de partido con datos públicos de ESPN (sin cuenta ni costo).
// ESPN no es una fuente oficial y su formato puede cambiar: todo se lee de forma defensiva
// y cada sección tiene su aviso si falta el dato.
import "server-only";

export type Lado = "home" | "away";
export type Equipo = { id: string; name: string; short: string; logo: string | null; score: string; winner: boolean };
export type Evento = { min: string; orden: number; tipo: "gol" | "autogol" | "penal" | "amarilla" | "roja" | "cambio"; lado: Lado | null; jugador: string; texto: string };
export type Jugador = { nombre: string; numero: string; pos: string; entro: boolean; salio: boolean };
export type Alineacion = { titulares: Jugador[]; suplentes: Jugador[] };
export type Resultado = { res: "G" | "E" | "P"; score: string; rival: string; fecha: string };
export type Partido = {
  id: string;
  date: string;
  state: "pre" | "in" | "post";
  status: string;
  venue: string;
  home: Equipo;
  away: Equipo;
  eventos: Evento[];
  alineaciones: Record<Lado, Alineacion> | null;
  forma: Record<Lado, Resultado[]>;
};

// ESPN_*_URL solo existe para pruebas locales con datos de ejemplo; en producción no se define.
const BASE = process.env.ESPN_SUMMARY_URL ?? "https://site.api.espn.com/apis/site/v2/sports/soccer/crc.1/summary?event=";

// Lectura segura de un JSON del que no controlamos la forma.
type J = Record<string, unknown>;
const obj = (v: unknown): J => (v && typeof v === "object" ? (v as J) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");

function tipoDe(t: string): Evento["tipo"] | null {
  const x = t.toLowerCase();
  if (x.includes("own")) return "autogol";
  if (x.includes("penalty") && (x.includes("scored") || x.includes("goal"))) return "penal";
  if (x.includes("goal")) return "gol";
  if (x.includes("yellow")) return x.includes("red") ? "roja" : "amarilla";
  if (x.includes("red")) return "roja";
  if (x.includes("substitution")) return "cambio";
  return null;
}

const RES: Record<string, Resultado["res"]> = { W: "G", D: "E", L: "P" };

export async function getPartido(id: string): Promise<Partido | null> {
  if (!/^\d{4,12}$/.test(id)) return null;
  try {
    const res = await fetch(BASE + id, { next: { revalidate: 120 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = obj(await res.json());
    const comp = obj(arr(obj(j.header).competitions)[0]);
    const status = obj(obj(comp.status).type);
    const comps = arr(comp.competitors).map(obj);

    const equipo = (c: J): Equipo => {
      const t = obj(c.team);
      return {
        id: str(t.id),
        name: str(t.displayName) || "Equipo",
        short: str(t.abbreviation),
        logo: str(obj(arr(t.logos)[0]).href) || null,
        score: str(c.score),
        winner: c.winner === true,
      };
    };
    const home = equipo(comps.find((c) => c.homeAway === "home") ?? comps[0] ?? {});
    const away = equipo(comps.find((c) => c.homeAway === "away") ?? comps[1] ?? {});
    if (!home.id || !away.id) return null;
    const lado = (teamId: string): Lado | null => (teamId === home.id ? "home" : teamId === away.id ? "away" : null);

    const eventos: Evento[] = arr(j.keyEvents)
      .map(obj)
      .map((e) => {
        const tipo = tipoDe(str(obj(e.type).type) || str(obj(e.type).text));
        if (!tipo) return null;
        const clock = obj(e.clock);
        return {
          min: str(clock.displayValue),
          orden: Number(clock.value) || 0,
          tipo,
          lado: lado(str(obj(e.team).id)),
          jugador: str(obj(obj(arr(e.participants)[0]).athlete).displayName),
          texto: str(e.text),
        };
      })
      .filter((e): e is Evento => e !== null)
      .sort((a, b) => a.orden - b.orden);

    let alineaciones: Partido["alineaciones"] = null;
    const rosters = arr(j.rosters).map(obj);
    if (rosters.some((r) => arr(r.roster).length)) {
      const vacia = (): Alineacion => ({ titulares: [], suplentes: [] });
      alineaciones = { home: vacia(), away: vacia() };
      for (const r of rosters) {
        const l = lado(str(obj(r.team).id)) ?? (r.homeAway === "away" ? "away" : "home");
        for (const p of arr(r.roster).map(obj)) {
          const a = obj(p.athlete);
          const jug: Jugador = {
            nombre: str(a.displayName) || str(a.fullName),
            numero: str(p.jersey) || str(a.jersey),
            pos: str(obj(a.position).abbreviation),
            entro: p.subbedIn === true,
            salio: p.subbedOut === true,
          };
          if (!jug.nombre) continue;
          (p.starter === true ? alineaciones[l].titulares : alineaciones[l].suplentes).push(jug);
        }
      }
      if (!alineaciones.home.titulares.length && !alineaciones.away.titulares.length) alineaciones = null;
    }

    const forma: Partido["forma"] = { home: [], away: [] };
    // ESPN la entrega en el primer nivel; se acepta también dentro de boxscore por si cambia.
    const ultimos = arr(j.lastFiveGames).length ? arr(j.lastFiveGames) : arr(obj(j.boxscore).lastFiveGames);
    for (const f of ultimos.map(obj)) {
      const l = lado(str(obj(f.team).id));
      if (!l) continue;
      forma[l] = arr(f.events)
        .map(obj)
        .map((e) => ({ res: RES[str(e.gameResult)], score: str(e.score), rival: str(obj(e.opponent).displayName) || str(e.opponent), fecha: str(e.gameDate) }))
        .filter((e): e is Resultado => !!e.res)
        .sort((a, b) => a.fecha.localeCompare(b.fecha))
        .slice(-5); // del más antiguo al más reciente
    }

    return {
      id,
      date: str(comp.date),
      state: (["pre", "in", "post"].includes(str(status.state)) ? str(status.state) : "pre") as Partido["state"],
      status: str(status.shortDetail) || str(status.description),
      venue: str(obj(obj(j.gameInfo).venue).fullName),
      home,
      away,
      eventos,
      alineaciones,
      forma,
    };
  } catch (e) {
    console.error("[partido]", id, (e as Error).message);
    return null;
  }
}
