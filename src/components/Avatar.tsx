import Image from "next/image";

export function Avatar({ src, name, size = 48, className = "" }: { src: string | null; name: string; size?: number; className?: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`Foto de ${name}`}
        width={size}
        height={size}
        className={`rounded-full object-cover shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <span
      aria-hidden="true"
      className={`rounded-full shrink-0 bg-ink text-white font-display font-black italic flex items-center justify-center ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}
