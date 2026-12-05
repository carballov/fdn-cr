const TZ = "America/Costa_Rica";

export function formatDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-CR", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(iso));
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

// Convierte "2026-12-03T15:30" (hora de Costa Rica, UTC-6 sin horario de verano) a ISO UTC.
export function crLocalToIso(local: string): string {
  return new Date(`${local}:00-06:00`).toISOString();
}

// ISO UTC -> valor para <input type="datetime-local"> en hora de Costa Rica.
export function isoToCrLocal(iso: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  const cr = new Date(d.getTime() - 6 * 60 * 60 * 1000);
  return cr.toISOString().slice(0, 16);
}

// "hace 5 minutos", "hace 3 horas", "hace 2 días"; a partir de 30 días, la fecha.
export function timeAgo(iso: string, now: number = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "hace un momento";
  if (min < 60) return `hace ${min} minuto${min === 1 ? "" : "s"}`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} hora${h === 1 ? "" : "s"}`;
  const d = Math.floor(h / 24);
  if (d < 30) return `hace ${d} día${d === 1 ? "" : "s"}`;
  return formatDate(iso);
}
