import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPartido, type Alineacion, type Evento, type Jugador, type Lado, type Partido } from "@/lib/partido";
import { StandingsTable } from "@/components/StandingsTable";
import { Escudo } from "@/components/partido/Escudo";
import { Racha } from "@/components/partido/Racha";

export const revalidate = 120;

const fecha = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const hora = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit" });
const corta = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", day: "numeric", month: "short" });
const valida = (id: string) => /^\d{4,12}$/.test(id);

export async function generateMetadata({ params }: PageProps<"/partidos/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!valida(id)) return { title: "Partido no encontrado" };
  const p = await getPartido(id);
  if (!p) return { title: "Partido", robots: { index: false } };
  const marcador = p.state === "pre" ? "vs" : `${p.home.score}-${p.away.score}`;
  return {
    title: `${p.home.name} ${marcador} ${p.away.name}`,
    description: `Ficha del partido ${p.home.name} contra ${p.away.name} de la Liga Tica: goles, tarjetas, alineaciones y racha de cada equipo.`,
    alternates: { canonical: `/partidos/${id}` },
  };
}

const ETIQUETA: Record<Evento["tipo"], string> = {
  gol: "Gol",
  autogol: "Autogol",
  penal: "Gol de penal",
  amarilla: "Tarjeta amarilla",
  roja: "Tarjeta roja",
  cambio: "Cambio",
};

function Icono({ tipo }: { tipo: Evento["tipo"] }) {
  if (tipo === "amarilla" || tipo === "roja")
    return <span aria-hidden="true" className={`inline-block h-4 w-3 rounded-sm ${tipo === "roja" ? "bg-rojo" : "bg-yellow-400"}`} />;
  if (tipo === "cambio")
    return (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-neutral-500">
        <path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" />
      </svg>
    );
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink">
      <circle cx="12" cy="12" r="9" />
      <path d="m12 7 4 3-1.5 5h-5L8 10z" />
    </svg>
  );
}

function Goleadores({ p, lado }: { p: Partido; lado: Lado }) {
  const goles = p.eventos.filter((e) => e.lado === lado && (e.tipo === "gol" || e.tipo === "penal" || e.tipo === "autogol"));
  return (
    <ul className={`space-y-0.5 text-sm text-neutral-300 ${lado === "home" ? "text-right" : "text-left"}`}>
      {goles.map((g, i) => (
        <li key={i}>
          {g.jugador || "Gol"} {g.min}
          {g.tipo === "penal" ? " (p)" : g.tipo === "autogol" ? " (a.g.)" : ""}
        </li>
      ))}
    </ul>
  );
}

function Cronologia({ p }: { p: Partido }) {
  if (!p.eventos.length) {
    const msg =
      p.state === "pre"
        ? "El partido aún no empieza. Aquí aparecerán los goles, las tarjetas y los cambios minuto a minuto."
        : p.home.score === "0" && p.away.score === "0" && p.state === "post"
          ? "Partido sin goles. ESPN no registró tarjetas ni cambios."
          : "ESPN todavía no tiene la cronología de este partido.";
    return <p className="rounded-lg border-2 border-dashed border-neutral-300 p-4 text-neutral-600">{msg}</p>;
  }
  return (
    <ol className="relative space-y-3 before:absolute before:inset-y-0 before:left-1/2 before:w-0.5 before:-translate-x-1/2 before:bg-neutral-200">
      {p.eventos.map((e, i) => {
        const izq = e.lado !== "away";
        const equipo = e.lado === "home" ? p.home.name : e.lado === "away" ? p.away.name : "";
        return (
          <li key={i} className="relative grid grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] items-center gap-2">
            <span className={izq ? "text-right" : ""}>
              {izq && <Detalle e={e} equipo={equipo} alinear="right" />}
            </span>
            <span className="relative z-10 mx-auto rounded-full bg-white px-2 py-0.5 text-center font-display text-sm font-black ring-2 ring-neutral-200">{e.min || "—"}</span>
            <span>{!izq && <Detalle e={e} equipo={equipo} alinear="left" />}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Detalle({ e, equipo, alinear }: { e: Evento; equipo: string; alinear: "left" | "right" }) {
  return (
    <span className={`inline-flex flex-col ${alinear === "right" ? "items-end" : "items-start"}`}>
      <span className="inline-flex items-center gap-1.5 text-sm font-bold">
        <Icono tipo={e.tipo} /> {ETIQUETA[e.tipo]}
      </span>
      <span className="text-sm text-neutral-700 break-words">{e.jugador || e.texto}</span>
      {equipo && <span className="sr-only">{equipo}</span>}
    </span>
  );
}

function ListaJugadores({ titulo, js }: { titulo: string; js: Jugador[] }) {
  if (!js.length) return null;
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-600">{titulo}</h4>
      <ul className="mt-2 space-y-1.5 text-sm">
        {js.map((j, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-7 shrink-0 text-right font-display font-black tabular-nums">{j.numero || "–"}</span>
            <span className="min-w-0 flex-1 truncate">{j.nombre}</span>
            {j.pos && <span className="text-xs text-neutral-600">{j.pos}</span>}
            {j.entro && <span className="text-xs font-bold text-green-700">entró</span>}
            {j.salio && <span className="text-xs font-bold text-rojo">salió</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Equipo11({ nombre, a }: { nombre: string; a: Alineacion }) {
  return (
    <div className="space-y-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <h3 className="font-display text-lg font-black">{nombre}</h3>
      <ListaJugadores titulo="Titulares" js={a.titulares} />
      <ListaJugadores titulo="Suplentes" js={a.suplentes} />
    </div>
  );
}

export default async function PartidoPage({ params }: PageProps<"/partidos/[id]">) {
  const { id } = await params;
  if (!valida(id)) notFound();
  const p = await getPartido(id);

  if (!p) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="rotulo justify-center text-2xl">Partido no disponible</h1>
        <p className="mt-4 text-neutral-700">
          No pudimos cargar los datos de este partido. La fuente (ESPN) puede no estar respondiendo; intente de nuevo en unos minutos.
        </p>
        <Link href="/liga-tica#partidos" className="mt-6 inline-block rounded-md bg-ink px-4 py-2.5 font-semibold text-white hover:bg-rojo">
          Ver resultados y calendario
        </Link>
      </div>
    );
  }

  const d = p.date ? new Date(p.date) : null;
  const estado =
    p.state === "in" ? (
      <span className="inline-flex items-center gap-1.5 font-extrabold text-green-400">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-400" />
        EN VIVO · {p.status}
      </span>
    ) : p.state === "post" ? (
      <span className="font-extrabold text-neutral-300">FINAL</span>
    ) : (
      <span className="font-extrabold text-neutral-300">{d ? hora.format(d) : "Por confirmar"}</span>
    );

  const detallesForma = (l: Lado) => p.forma[l].map((f) => `${f.res === "G" ? "Ganó" : f.res === "E" ? "Empató" : "Perdió"} ${f.score} con ${f.rival}${f.fecha ? ` (${corta.format(new Date(f.fecha))})` : ""}`);

  return (
    <div>
      <section className="border-b-4 border-rojo bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 pt-4">
          <Link href="/liga-tica#partidos" className="text-sm font-semibold text-red-300 hover:text-white">
            ← Resultados y calendario
          </Link>
          <p className="mt-3 text-center text-xs font-bold uppercase tracking-widest text-neutral-300">
            Liga Tica{d ? ` · ${fecha.format(d)}` : ""}
          </p>
          <h1 className="sr-only">
            {p.home.name} {p.state === "pre" ? "contra" : `${p.home.score} a ${p.away.score}`} {p.away.name}
          </h1>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-5 sm:gap-8">
            <div className="flex flex-col items-center gap-2 text-center sm:flex-row-reverse sm:justify-start sm:text-right">
              <Escudo src={p.home.logo} nombre={p.home.name} size={64} />
              <span className="font-display text-base font-black sm:text-2xl">{p.home.name}</span>
            </div>
            <div className="text-center" aria-hidden="true">
              <p className="font-display text-5xl font-black tabular-nums sm:text-6xl">
                {p.state === "pre" ? "vs" : (
                  <>
                    {p.home.score}
                    <span className="px-2 text-neutral-500">-</span>
                    {p.away.score}
                  </>
                )}
              </p>
              <p className="mt-1 text-xs">{estado}</p>
            </div>
            <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-start sm:text-left">
              <Escudo src={p.away.logo} nombre={p.away.name} size={64} />
              <span className="font-display text-base font-black sm:text-2xl">{p.away.name}</span>
            </div>
          </div>
          {p.state !== "pre" && (
            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 sm:gap-8">
              <Goleadores p={p} lado="home" />
              <span className="w-16 sm:w-28" />
              <Goleadores p={p} lado="away" />
            </div>
          )}
          {p.state === "in" && <p className="sr-only">{`En vivo, ${p.status}`}</p>}
          {p.venue && <p className="mt-3 text-center text-xs text-neutral-300">{p.venue}</p>}
          <nav aria-label="Secciones del partido" className="mt-3 flex justify-center gap-6 text-sm font-bold">
            <a href="#resumen" className="px-1 py-3 text-white shadow-[inset_0_-3px_0_var(--color-rojo)]">Resumen</a>
            <a href="#alineaciones" className="px-1 py-3 text-neutral-300 hover:text-white">Alineaciones</a>
            <a href="#tabla" className="px-1 py-3 text-neutral-300 hover:text-white">Tabla</a>
          </nav>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-5">
        <section id="resumen" aria-labelledby="crono-t" className="min-w-0 scroll-mt-24 rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-3">
          <h2 id="crono-t" className="font-display text-xl font-black">Cronología</h2>
          <div className="mt-2 mb-4 grid grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
            <span className="text-right">{p.home.name}</span>
            <span />
            <span>{p.away.name}</span>
          </div>
          <Cronologia p={p} />
          {p.state === "in" && <p className="mt-4 text-xs text-neutral-600">Se actualiza cada 2 minutos.</p>}
        </section>

        <section aria-labelledby="forma-t" className="min-w-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 id="forma-t" className="font-display text-xl font-black">Llegaban así</h2>
          <p className="mt-1 text-xs text-neutral-600">Últimos 5 partidos, del más antiguo al más reciente.</p>
          {(["home", "away"] as const).map((l) => (
            <div key={l} className="mt-4">
              <p className="flex items-center gap-2 font-bold">
                <Escudo src={p[l].logo} nombre={p[l].name} size={22} /> {p[l].name}
              </p>
              <div className="mt-2">
                <Racha r={p.forma[l].map((f) => f.res)} grande detalles={detallesForma(l)} />
              </div>
              {p.forma[l].length > 0 && (
                <ul className="mt-2 space-y-0.5 text-xs text-neutral-600">
                  {detallesForma(l).slice().reverse().map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>

        <section id="alineaciones" aria-labelledby="ali-t" className="min-w-0 scroll-mt-24 lg:col-span-5">
          <h2 id="ali-t" className="rotulo text-2xl">Alineaciones</h2>
          {p.alineaciones ? (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Equipo11 nombre={p.home.name} a={p.alineaciones.home} />
                <Equipo11 nombre={p.away.name} a={p.alineaciones.away} />
              </div>
              <p className="mt-2 text-xs text-neutral-600">La fuente no indica la formación táctica.</p>
            </>
          ) : (
            <p className="mt-4 rounded-lg border-2 border-dashed border-neutral-300 p-4 text-neutral-600">
              {p.state === "pre" ? "Las alineaciones se publican cerca de la hora del partido." : "ESPN no tiene las alineaciones de este partido."}
            </p>
          )}
        </section>

        <section id="tabla" aria-labelledby="tabla-t" className="min-w-0 scroll-mt-24 lg:col-span-5">
          <h2 id="tabla-t" className="rotulo text-2xl mb-3">Tabla de posiciones</h2>
          <Suspense fallback={<p className="text-neutral-600">Cargando tabla…</p>}>
            <StandingsTable destacar={[p.home.name, p.away.name]} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
