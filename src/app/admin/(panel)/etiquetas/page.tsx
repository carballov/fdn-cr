import { requireAdminPage } from "@/lib/supabase/server";
import { TagForm } from "./TagForm";

export default async function AdminEtiquetas() {
  const ctx = await requireAdminPage();
  const { data } = await ctx.supabase.from("tags").select("id, slug, name, kind, keywords").order("kind").order("name");
  return (
    <div className="space-y-6">
      <h1 className="font-display font-black text-2xl">Etiquetas</h1>
      <p className="text-sm text-neutral-600">
        Equipos, jugadores y temas. Cada etiqueta tiene su página pública en /tema/… Las palabras clave sirven para etiquetar solos
        los videos nuevos que llegan de YouTube.
      </p>
      <TagForm />
      <ul className="divide-y divide-neutral-200 rounded-lg bg-white overflow-hidden">
        {(data ?? []).map((t) => (
          <li key={t.id} className="px-4 py-3 text-sm">
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-neutral-200 mr-2">{t.kind}</span>
            <a href={`/tema/${t.slug}`} target="_blank" className="font-semibold underline">{t.name}</a>
            {t.keywords?.length > 0 && <p className="text-xs text-neutral-500 mt-1">Palabras clave: {t.keywords.join(", ")}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
