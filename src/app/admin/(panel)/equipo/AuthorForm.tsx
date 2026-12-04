"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveAuthor, type SaveState } from "../../actions";
import { uploadImage } from "@/lib/upload";
import type { Author } from "@/lib/data";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";
const label = "text-sm font-semibold";

export function AuthorForm({ author }: { author: Author | null }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveAuthor, {});
  const [photo, setPhoto] = useState(author?.photo_url ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setErr(null);
    setBusy(true);
    try {
      setPhoto(await uploadImage(f, "equipo"));
    } catch (er) {
      setErr((er as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form action={action} className="space-y-4 rounded-lg bg-white p-4 md:p-6">
      <input type="hidden" name="id" value={author?.id ?? ""} />
      <input type="hidden" name="photo_url" value={photo} />
      {state.error && <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-rojo">{state.error}</p>}
      {state.ok && state.message && <p role="status" className="rounded-md bg-green-100 border border-green-300 px-4 py-3 text-sm font-semibold text-green-900">{state.message}</p>}

      <div className="flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Foto actual" className="w-24 h-24 rounded-full object-cover" />
        ) : (
          <div className="w-24 h-24 rounded-full bg-neutral-200 flex items-center justify-center text-xs text-neutral-500">Sin foto</div>
        )}
        <label className="cursor-pointer px-3 py-2 rounded-md border border-neutral-300 text-sm font-semibold hover:border-rojo">
          {busy ? "Subiendo…" : photo ? "Cambiar foto" : "Subir foto"}
          <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} disabled={busy} />
        </label>
      </div>
      <p className="text-xs text-neutral-500">Mejor una foto de frente, de pecho para arriba. Se muestra recortada en círculo.</p>
      {err && <p role="alert" className="text-sm text-rojo">{err}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Nombre con el que firma</label>
          <input id="name" name="name" required maxLength={120} defaultValue={author?.name} className={input} />
        </div>
        <div>
          <label htmlFor="role" className={label}>Cargo</label>
          <input id="role" name="role" maxLength={120} defaultValue={author?.role} placeholder="Ej.: Periodista" className={input} />
        </div>
      </div>
      <div>
        <label htmlFor="bio" className={label}>Bio</label>
        <textarea id="bio" name="bio" rows={7} maxLength={2000} defaultValue={author?.bio} className={input} placeholder="Deje una línea en blanco para separar párrafos." />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="instagram" className={label}>Instagram (usuario)</label>
          <input id="instagram" name="instagram" maxLength={60} defaultValue={author?.instagram} placeholder="usuario_sin_arroba" className={input} />
        </div>
        <div>
          <label htmlFor="sort_order" className={label}>Orden en el equipo</label>
          <input id="sort_order" name="sort_order" type="number" min={0} max={99} defaultValue={author?.sort_order ?? 10} className={input} />
        </div>
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="bio_approved" defaultChecked={author ? !author.bio_draft : true} className="w-5 h-5 accent-rojo" />
        <span>Bio aprobada <span className="text-sm text-neutral-500">(si no, se muestra el aviso de bio propuesta)</span></span>
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="active" defaultChecked={author?.active ?? true} className="w-5 h-5 accent-rojo" />
        <span>Visible en el sitio</span>
      </label>
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={pending || busy} className="px-5 py-2.5 rounded-md text-sm font-semibold bg-rojo text-white hover:bg-rojo-oscuro disabled:opacity-50">
          {pending ? "Guardando…" : author ? "Guardar cambios" : "Agregar persona"}
        </button>
        {author && (
          <>
            <Link href={`/autor/${author.slug}`} target="_blank" className="text-sm font-semibold underline">Ver perfil público</Link>
            <a href={`/portafolio/${author.slug}`} target="_blank" className="text-sm font-semibold underline">Portafolio PDF</a>
          </>
        )}
      </div>
    </form>
  );
}
