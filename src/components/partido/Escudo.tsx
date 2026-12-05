export function Escudo({ src, nombre, size = 56 }: { src: string | null; nombre: string; size?: number }) {
  if (!src)
    return (
      <span
        role="img"
        aria-label={`Escudo de ${nombre}`}
        style={{ width: size, height: size }}
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-800 font-display font-black text-white"
      >
        {nombre.slice(0, 1)}
      </span>
    );
  // Escudos de ESPN (a.espncdn.com, permitido en la CSP).
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={`Escudo de ${nombre}`} width={size} height={size} style={{ width: size, height: size }} className="shrink-0 object-contain" />;
}
