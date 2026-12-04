"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { savePost, deletePost, createCategory, type SaveState } from "../../actions";
import { RichEditor } from "./RichEditor";
import { TagPicker } from "../TagPicker";
import { uploadImage } from "@/lib/upload";
import { isoToCrLocal, slugify } from "@/lib/format";
import { KIND_LABEL, type Author, type Category, type Kind, type Poll, type Post, type Stadium } from "@/lib/data";

const input =
  "mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base focus:border-rojo focus:outline-none focus:ring-2 focus:ring-rojo/30";
const label = "text-sm font-semibold";

export function PostEditor({
  post,
  categories: initialCats,
  authors,
  stadiums = [],
  poll = null,
  tags = [],
  selectedTags = [],
}: {
  post: Post | null;
  categories: Category[];
  authors: Pick<Author, "id" | "name" | "active">[];
  stadiums?: Pick<Stadium, "id" | "name">[];
  poll?: Pick<Poll, "question" | "options"> | null;
  tags?: { id: string; name: string; kind: string }[];
  selectedTags?: string[];
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(savePost, {});
  const [cats, setCats] = useState(initialCats);
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body_html ?? "");
  const [cover, setCover] = useState(post?.cover_url ?? "");
  const [categoryId, setCategoryId] = useState(post?.category_id ?? cats[0]?.id ?? "");
  const [coverBusy, setCoverBusy] = useState(false);
  const [coverErr, setCoverErr] = useState<string | null>(null);
  const [postId, setPostId] = useState<string | null>(post?.id ?? null);
  const [authorId, setAuthorId] = useState(post?.author_id ?? authors.find((a) => a.active)?.id ?? "");
  const [autoAt, setAutoAt] = useState(0);
  const [autoMsg, setAutoMsg] = useState<string | null>(null);
  const [lastEdit, setLastEdit] = useState(0);
  const dirty = lastEdit > Math.max(state.ok && state.at ? state.at : 0, autoAt);
  const setDirty = (v: boolean) => { if (v) setLastEdit(Date.now()); };
  const [deleting, startDelete] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const published = post?.status === "published";

  // Aviso al salir con cambios sin guardar.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // Autoguardado de borradores cada 30 segundos (nunca toca notas publicadas).
  const autosaving = useRef(false);
  const live = useRef({ dirty, pending, postId });
  useEffect(() => {
    live.current = { dirty, pending, postId };
  }, [dirty, pending, postId]);
  useEffect(() => {
    if (published) return;
    const t = setInterval(async () => {
      const { dirty, pending, postId } = live.current;
      if (!dirty || pending || autosaving.current || !formRef.current) return;
      const fd = new FormData(formRef.current);
      if (!String(fd.get("title") ?? "").trim()) return;
      fd.set("intent", "autosave");
      fd.set("id", postId ?? "");
      autosaving.current = true;
      try {
        const res = await savePost({}, fd);
        if (res.ok && res.id) {
          if (!postId) {
            setPostId(res.id);
            window.history.replaceState(null, "", `/admin/publicaciones/${res.id}`);
          }
          setAutoAt(Date.now());
          setAutoMsg(
            `Guardado automático ${new Intl.DateTimeFormat("es-CR", { hour: "numeric", minute: "2-digit" }).format(new Date())}`,
          );
        }
      } catch {
        setAutoMsg("Sin conexión: el borrador no se pudo guardar todavía");
      } finally {
        autosaving.current = false;
      }
    }, 30000);
    return () => clearInterval(t);
  }, [published]);

  const onCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setCoverErr(null);
    setCoverBusy(true);
    try {
      setCover(await uploadImage(f));
      setDirty(true);
    } catch (err) {
      setCoverErr((err as Error).message);
    } finally {
      setCoverBusy(false);
    }
  };

  const onNewCategory = async () => {
    const name = window.prompt("Nombre de la nueva categoría:");
    if (!name) return;
    const res = await createCategory(name);
    if (res.error || !res.id) return alert(res.error ?? "No se pudo crear.");
    if (!cats.find((c) => c.id === res.id)) setCats([...cats, { id: res.id, name: res.name!, slug: slugify(res.name!) }]);
    setCategoryId(res.id);
    setDirty(true);
  };

  const onDelete = () => {
    if (!postId) return;
    if (!window.confirm("¿Eliminar esta publicación para siempre? No se puede deshacer.")) return;
    startDelete(() => deletePost(postId));
  };

  return (
    <form ref={formRef} action={action} onChange={() => setDirty(true)} className="space-y-5 pb-28">
      <input type="hidden" name="id" value={postId ?? ""} />
      <input type="hidden" name="body_html" value={body} />
      <input type="hidden" name="cover_url" value={cover} />

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-rojo">
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p role="status" className="rounded-md bg-green-100 border border-green-300 px-4 py-3 text-sm font-semibold text-green-900">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="title" className={label}>Título</label>
        <input
          id="title" name="title" required maxLength={200} value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`${input} font-display font-bold text-xl`}
          placeholder="Título de la publicación"
        />
      </div>

      <div>
        <label htmlFor="excerpt" className={label}>
          Bajada o resumen <span className="font-normal text-neutral-500">({excerpt.length}/400)</span>
        </label>
        <textarea
          id="excerpt" name="excerpt" rows={3} maxLength={400} value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)} className={input}
          placeholder="Una o dos frases que resuman la nota. También se usa al compartir en redes."
        />
      </div>

      <div>
        <label htmlFor="kind" className={label}>Tipo de pieza</label>
        <select id="kind" name="kind" defaultValue={post?.kind ?? "noticia"} className={input}>
          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
            <option key={k} value={k}>{KIND_LABEL[k]}</option>
          ))}
        </select>
        <p className="text-xs text-neutral-500 mt-1">Se muestra en la nota para separar información de opinión.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category_id" className={label}>Categoría</label>
          <div className="flex gap-2">
            <select
              id="category_id" name="category_id" value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)} className={input}
            >
              <option value="">Sin categoría</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button type="button" onClick={onNewCategory} className="mt-1 shrink-0 px-3 rounded-md border border-neutral-300 bg-white text-sm font-semibold hover:border-rojo">
              + Nueva
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="author_id" className={label}>Autor</label>
          <select id="author_id" name="author_id" value={authorId} onChange={(e) => setAuthorId(e.target.value)} className={input}>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.active ? "" : " (inactivo)"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="rounded-md border border-neutral-300 bg-white p-4">
        <legend className={`${label} px-1`}>Imagen principal</legend>
        {cover ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="Vista previa de la imagen principal" className="w-full max-h-72 object-cover rounded-md" />
            <div className="flex gap-2">
              <label className="cursor-pointer px-3 py-2 rounded-md border border-neutral-300 text-sm font-semibold hover:border-rojo">
                Cambiar
                <input type="file" accept="image/*" className="sr-only" onChange={onCover} />
              </label>
              <button type="button" onClick={() => { setCover(""); setDirty(true); }} className="px-3 py-2 rounded-md text-sm font-semibold text-rojo">
                Quitar
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-neutral-300 py-8 cursor-pointer hover:border-rojo text-center">
            <span className="font-semibold">{coverBusy ? "Subiendo…" : "Tomar o elegir foto"}</span>
            <span className="text-xs text-neutral-500">Se comprime automáticamente</span>
            <input type="file" accept="image/*" className="sr-only" onChange={onCover} disabled={coverBusy} />
          </label>
        )}
        {coverErr && <p role="alert" className="text-sm text-rojo mt-2">{coverErr}</p>}
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <div>
            <label htmlFor="cover_alt" className={label}>Descripción de la imagen</label>
            <input id="cover_alt" name="cover_alt" defaultValue={post?.cover_alt} maxLength={300} className={input} placeholder="Qué se ve en la foto" />
          </div>
          <div>
            <label htmlFor="cover_credit" className={label}>Crédito</label>
            <input id="cover_credit" name="cover_credit" defaultValue={post?.cover_credit} maxLength={200} className={input} placeholder="Ej.: Unsplash / Nombre del fotógrafo" />
          </div>
        </div>
      </fieldset>

      {cats.find((c) => c.id === categoryId)?.slug === "juveniles" && (
        <p role="note" className="rounded-md bg-yellow-50 border border-yellow-300 p-3 text-sm text-yellow-950">
          <strong>Menores de edad:</strong> antes de publicar nombres, fotos o entrevistas de jugadores menores, confirme que tiene
          permiso de sus padres, madres o encargados, o del club. No incluya su colegio ni su domicilio.
          <br />
          <strong>Categoría:</strong> marque abajo, en Etiquetas, la categoría (Juveniles U-12 a U-20) para que la nota salga en su pestaña.
        </p>
      )}

      {tags.length > 0 && <TagPicker tags={tags} selected={selectedTags} />}

      <div>
        <span className={label} id="cuerpo-label">Cuerpo</span>
        <div className="mt-1" aria-labelledby="cuerpo-label">
          <RichEditor initialHtml={post?.body_html ?? ""} onChange={(h) => { setBody(h); setDirty(true); }} />
        </div>
      </div>

      <details className="rounded-md border border-neutral-300 bg-white p-4">
        <summary className="font-semibold cursor-pointer">Opciones</summary>
        <div className="mt-4 space-y-4">
          <label className="flex items-center gap-3">
            <input type="checkbox" name="live_open" defaultChecked={post?.live_open} className="w-5 h-5 accent-rojo" />
            <span>Cobertura en vivo abierta <span className="text-neutral-500 text-sm">(para piezas tipo &quot;En vivo&quot;)</span></span>
          </label>
          {postId && (
            <a href={`/admin/envivo/${postId}`} className="inline-block text-sm font-semibold text-rojo underline">
              Abrir panel de minuto a minuto →
            </a>
          )}
          <label className="flex items-center gap-3">
            <input type="checkbox" name="featured" defaultChecked={post?.featured} className="w-5 h-5 accent-rojo" />
            <span>Destacar en la portada <span className="text-neutral-500 text-sm">(reemplaza a la destacada actual)</span></span>
          </label>
          <div>
            <label htmlFor="published_at" className={label}>Fecha de publicación (hora de Costa Rica)</label>
            <input
              id="published_at" name="published_at" type="datetime-local"
              defaultValue={post?.published_at ? isoToCrLocal(post.published_at) : ""}
              className={input}
            />
            <p className="text-xs text-neutral-500 mt-1">Déjela vacía para usar el momento en que se publica. Una fecha futura programa la nota.</p>
          </div>
          {stadiums.length > 0 && (
            <div>
              <label htmlFor="stadium_id" className={label}>Estadio (si se cubrió en un estadio)</label>
              <select id="stadium_id" name="stadium_id" defaultValue={post?.stadium_id ?? ""} className={input}>
                <option value="">Ninguno</option>
                {stadiums.map((st) => (
                  <option key={st.id} value={st.id}>{st.name}</option>
                ))}
              </select>
            </div>
          )}
          <fieldset className="rounded-md border border-neutral-200 p-3">
            <legend className={`${label} px-1`}>Encuesta de debate (opcional)</legend>
            <input name="poll_question" defaultValue={poll?.question} maxLength={200} placeholder="Pregunta, ej.: ¿Quién gana el clásico?" className={input} aria-label="Pregunta de la encuesta" />
            <div className="grid gap-2 sm:grid-cols-2 mt-2">
              {[0, 1, 2, 3].map((i) => (
                <input
                  key={i}
                  name={`poll_option_${i}`}
                  defaultValue={poll?.options[i]}
                  maxLength={120}
                  placeholder={`Opción ${i + 1}${i > 1 ? " (opcional)" : ""}`}
                  aria-label={`Opción ${i + 1} de la encuesta`}
                  className={input}
                />
              ))}
            </div>
            <p className="text-xs text-neutral-500 mt-1">Deje la pregunta vacía para quitar la encuesta. Cambiar las opciones no borra los votos.</p>
          </fieldset>
          <div>
            <label htmlFor="correction" className={label}>Fe de erratas</label>
            <textarea id="correction" name="correction" rows={2} maxLength={1000} defaultValue={post?.correction} placeholder="Si corrigió un error después de publicar, explíquelo aquí. Se muestra con la fecha al final de la nota." className={input} />
          </div>
          <div>
            <label htmlFor="slug" className={label}>Dirección web</label>
            <div className="flex items-center mt-1 text-sm text-neutral-500">
              <span className="shrink-0">/articulos/</span>
              <input id="slug" name="slug" defaultValue={post?.slug} placeholder={slugify(title) || "se-genera-del-titulo"} className={`${input} mt-0 ml-1`} />
            </div>
          </div>
          {postId && (
            <button type="button" onClick={onDelete} disabled={deleting} className="text-sm font-semibold text-rojo underline">
              {deleting ? "Eliminando…" : "Eliminar publicación"}
            </button>
          )}
        </div>
      </details>

      {/* Barra de acciones fija: cómoda desde el celular */}
      <div className="fixed bottom-16 md:bottom-0 inset-x-0 z-20 bg-white border-t border-neutral-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <p className="sm:hidden px-4 pt-1.5 text-[11px] text-neutral-500" aria-live="polite">
          {pending ? "Guardando…" : dirty ? "Cambios sin guardar" : autoMsg ?? ""}
        </p>
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-2">
          <span className="hidden sm:inline text-xs text-neutral-500 mr-auto">
            {pending ? "Guardando…" : dirty ? "Cambios sin guardar" : autoMsg ?? (published ? "Publicada" : postId ? "Borrador" : "Nueva")}
          </span>
          {published && post ? (
            <Link href={`/articulos/${post.slug}`} target="_blank" className="px-3 py-2.5 rounded-md text-sm font-semibold border border-neutral-300">
              Ver
            </Link>
          ) : (
            postId && (
              <Link
                href={`/admin/vista-previa/${postId}`}
                target="_blank"
                title="Muestra la última versión guardada"
                className="px-3 py-2.5 rounded-md text-sm font-semibold border border-neutral-300"
              >
                Vista previa
              </Link>
            )
          )}
          {published ? (
            <button type="submit" name="intent" value="unpublish" disabled={pending} className="px-3 py-2.5 rounded-md text-sm font-semibold border border-neutral-300 disabled:opacity-50">
              Retirar
            </button>
          ) : (
            <button type="submit" name="intent" value="draft" disabled={pending} className="flex-1 sm:flex-none px-4 py-2.5 rounded-md text-sm font-semibold border border-neutral-300 disabled:opacity-50">
              Guardar borrador
            </button>
          )}
          <button type="submit" name="intent" value="publish" disabled={pending} className="flex-1 sm:flex-none px-5 py-2.5 rounded-md text-sm font-semibold bg-rojo text-white hover:bg-rojo-oscuro disabled:opacity-50">
            {pending ? "Guardando…" : published ? "Actualizar" : "Publicar"}
          </button>
        </div>
      </div>
    </form>
  );
}
