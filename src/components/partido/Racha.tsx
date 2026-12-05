// Cuadritos de racha: G = ganó (verde), E = empató (gris), P = perdió (rojo). Con texto para lectores de pantalla.
const COLOR = { G: "bg-green-700", E: "bg-neutral-500", P: "bg-rojo" } as const;
const NOMBRE = { G: "ganó", E: "empató", P: "perdió" } as const;

export function Racha({ r, grande = false, detalles }: { r: ("G" | "E" | "P")[]; grande?: boolean; detalles?: string[] }) {
  if (!r.length) return <span className="text-xs text-neutral-500">Sin datos</span>;
  const size = grande ? "h-8 w-8 text-sm" : "h-5 w-5 text-[10px]";
  return (
    <span className="inline-flex gap-1" role="list" aria-label="Racha, del partido más antiguo al más reciente">
      {r.map((x, i) => (
        <span
          key={i}
          role="listitem"
          title={detalles?.[i]}
          className={`${size} ${COLOR[x]} inline-flex items-center justify-center rounded font-black text-white`}
        >
          <span aria-hidden="true">{x}</span>
          <span className="sr-only">{detalles?.[i] ?? NOMBRE[x]}</span>
        </span>
      ))}
    </span>
  );
}
