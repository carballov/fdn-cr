// 20. Tabla de posiciones automática (datos públicos de ESPN, se actualizan cada hora).
export type Row = {
  rank: number;
  team: string;
  logo: string | null;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  diff: string;
  points: number;
};

export type Standings = { season: string; group: string; rows: Row[]; updated: string } | null;

// ESPN_*_URL solo existe para pruebas locales con datos de ejemplo; en producción no se define.
const URL = process.env.ESPN_STANDINGS_URL ?? "https://site.api.espn.com/apis/v2/sports/soccer/crc.1/standings";

export async function getStandings(): Promise<Standings> {
  try {
    const res = await fetch(URL, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    const child = j.children?.[0];
    const entries = child?.standings?.entries ?? [];
    const num = (e: { stats: { name: string; value?: number; displayValue: string }[] }, n: string) => {
      const s = e.stats.find((x) => x.name === n);
      return s ? Number(s.value ?? s.displayValue) || 0 : 0;
    };
    const rows: Row[] = entries
      .map((e: { team: { displayName: string; logos?: { href: string }[] }; stats: { name: string; value?: number; displayValue: string }[] }) => ({
        rank: num(e, "rank"),
        team: e.team.displayName,
        logo: e.team.logos?.[0]?.href ?? null,
        played: num(e, "gamesPlayed"),
        wins: num(e, "wins"),
        draws: num(e, "ties"),
        losses: num(e, "losses"),
        gf: num(e, "pointsFor"),
        ga: num(e, "pointsAgainst"),
        diff: e.stats.find((x) => x.name === "pointDifferential")?.displayValue ?? "0",
        points: num(e, "points"),
      }))
      .sort((a: Row, b: Row) => a.rank - b.rank);
    if (!rows.length) return null;
    return {
      season: child?.standings?.seasonDisplayName ?? j.seasons?.[0]?.displayName ?? "",
      group: child?.name ?? "",
      rows,
      updated: new Date().toISOString(),
    };
  } catch (e) {
    console.error("[tabla]", (e as Error).message);
    return null;
  }
}
