import type { Metadata } from "next";
import { getVideos } from "@/lib/data";
import { VideoCard } from "@/components/VideoCard";
import { site } from "@/lib/site";
import { SocialIcon } from "@/components/SocialIcon";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Clips y videos",
  description: "Clips, análisis y debate en video sobre la Liga Tica, de FDN Costa Rica.",
  alternates: { canonical: "/videos" },
};

export default async function Videos() {
  const videos = await getVideos();
  const videoSocials = site.socials.filter((s) => ["TikTok", "Instagram", "YouTube"].includes(s.name) && s.url);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="rotulo text-3xl border-b-2 border-ink pb-2">Clips y videos</h1>
      {videos.length === 0 ? (
        <div className="mt-10">
          <p className="text-neutral-600">Pronto encontrará aquí los clips de FDN. Mientras tanto, puede verlos en:</p>
          <ul className="flex flex-wrap gap-3 mt-4">
            {videoSocials.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-ink text-white hover:bg-rojo"
                >
                  <SocialIcon name={s.name} /> {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
}
