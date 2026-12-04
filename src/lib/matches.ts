// 22. Resultados y calendario de la Primera División (datos públicos de ESPN).
export type Match = {
  id: string;
  date: string;
  state: "pre" | "in" | "post";
  status: string;
  venue: string;
  home: { name: string; short: string; logo: string | null; score: string };
  away: { name: string; short: string; logo: string | null; score: string };
};

const BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/crc.1/scoreboard";

type EspnComp = {
  team: { displayName: string; abbreviation: string; logo?: string };
  homeAway: "home" | "away";
  score?: string;
};
type EspnEvent = {
  id: string;
  date: string;
  status: { type: { state: "pre" | "in" | "post"; description: string; shortDetail?: string } };
  competitions: { venue?: { fullName?: string }; competitors: EspnComp[] }[];
};

function month(d: Date) {
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

async function fetchMonth(m: string): Promise<EspnEvent[]> {
  const res = await fetch(`${BASE}?dates=${m}&limit=200`, { next: { revalidate: 900 } });
  if (!res.ok) return [];
  const j = await res.json();
  return j.events ?? [];
}

export async function getMatches(): Promise<{ recent: Match[]; upcoming: Match[]; live: Match[] } | null> {
  try {
    const now = new Date();
    const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const lists = await Promise.all([prev, now, next].map((d) => fetchMonth(month(d))));
    const seen = new Set<string>();
    const all: Match[] = lists
      .flat()
      .filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)))
      .map((e) => {
        const c = e.competitions[0];
        const side = (h: "home" | "away") => {
          const t = c.competitors.find((x) => x.homeAway === h)!;
          return { name: t.team.displayName, short: t.team.abbreviation, logo: t.team.logo ?? null, score: t.score ?? "" };
        };
        return {
          id: e.id,
          date: e.date,
          state: e.status.type.state,
          status: e.status.type.shortDetail ?? e.status.type.description,
          venue: c.venue?.fullName ?? "",
          home: side("home"),
          away: side("away"),
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      live: all.filter((m) => m.state === "in"),
      recent: all.filter((m) => m.state === "post").slice(-10).reverse(),
      upcoming: all.filter((m) => m.state === "pre").slice(0, 10),
    };
  } catch (e) {
    console.error("[partidos]", (e as Error).message);
    return null;
  }
}
