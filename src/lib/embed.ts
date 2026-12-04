export type Platform = "youtube" | "tiktok" | "instagram" | "upload";

export type Embed =
  | { kind: "iframe"; src: string; vertical: boolean }
  | { kind: "video"; src: string }
  | null;

export function detectPlatform(url: string): Platform | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.toLowerCase();
    // Dominio exacto o subdominio real (".youtube.com"); evita "evilyoutube.com".
    const is = (d: string) => host === d || host.endsWith(`.${d}`);
    if (is("youtu.be") || is("youtube.com")) return "youtube";
    if (is("tiktok.com")) return "tiktok";
    if (is("instagram.com")) return "instagram";
    return null;
  } catch {
    return null;
  }
}

export function toEmbed(platform: Platform, url: string): Embed {
  try {
    if (platform === "upload") return { kind: "video", src: url };
    const u = new URL(url);
    if (platform === "youtube") {
      let id = "";
      let vertical = false;
      if (u.hostname === "youtu.be" || u.hostname.endsWith(".youtu.be")) id = u.pathname.slice(1);
      else if (u.pathname.startsWith("/shorts/")) {
        id = u.pathname.split("/")[2];
        vertical = true;
      } else if (u.pathname.startsWith("/embed/")) id = u.pathname.split("/")[2];
      else if (u.pathname.startsWith("/live/")) id = u.pathname.split("/")[2];
      else id = u.searchParams.get("v") || "";
      if (!/^[\w-]{6,20}$/.test(id)) return null;
      return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}`, vertical };
    }
    if (platform === "tiktok") {
      const m = u.pathname.match(/\/video\/(\d+)/);
      if (!m) return null;
      return { kind: "iframe", src: `https://www.tiktok.com/embed/v2/${m[1]}`, vertical: true };
    }
    if (platform === "instagram") {
      const m = u.pathname.match(/\/(p|reel|reels|tv)\/([\w-]+)/);
      if (!m) return null;
      const type = m[1] === "reels" ? "reel" : m[1];
      return { kind: "iframe", src: `https://www.instagram.com/${type}/${m[2]}/embed`, vertical: true };
    }
  } catch {
    return null;
  }
  return null;
}

export const platformLabel: Record<Platform, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  upload: "Video",
};
