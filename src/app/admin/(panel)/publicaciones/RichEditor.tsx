"use client";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/upload";
import { detectPlatform, toEmbed } from "@/lib/embed";

type Props = { initialHtml: string; onChange: (html: string) => void };

function Btn({
  onClick, active, label, children, disabled,
}: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      className="min-w-10 h-10 px-2 rounded-md text-sm font-bold text-neutral-800 hover:bg-neutral-200 aria-pressed:bg-ink aria-pressed:text-white disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, onImage, uploading }: { editor: Editor; onImage: () => void; uploading: boolean }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enlace (deje vacío para quitarlo):", prev ?? "https://");
    if (url === null) return;
    if (!url || url === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <div
      role="toolbar"
      aria-label="Formato del texto"
      className="sticky top-14 z-20 flex flex-wrap gap-0.5 border-b border-neutral-200 bg-white/95 backdrop-blur p-1"
    >
      <Btn label="Negrita" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}>B</Btn>
      <Btn label="Cursiva" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></Btn>
      <Btn label="Subtítulo" active={s.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Btn>
      <Btn label="Subtítulo menor" active={s.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Btn>
      <Btn label="Lista" active={s.ul} onClick={() => editor.chain().focus().toggleBulletList().run()}>•</Btn>
      <Btn label="Lista numerada" active={s.ol} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1.</Btn>
      <Btn label="Cita" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>“ ”</Btn>
      <Btn label="Enlace" active={s.link} onClick={setLink}>🔗</Btn>
      <Btn label="Insertar imagen" onClick={onImage} disabled={uploading}>{uploading ? "…" : "🖼"}</Btn>
      <Btn
        label="Insertar video de YouTube, TikTok o Instagram"
        onClick={() => {
          const url = window.prompt("Pegue el enlace del video (YouTube, TikTok o Instagram):", "https://")?.trim();
          if (!url || url === "https://") return;
          const p = detectPlatform(url);
          if (!p || !toEmbed(p, url)) {
            window.alert("Ese enlace no se reconoce. Use el enlace directo al video o reel.");
            return;
          }
          editor
            .chain()
            .focus()
            .insertContent({ type: "paragraph", content: [{ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] }] })
            .run();
        }}
      >
        ▶
      </Btn>
      <Btn label="Deshacer" onClick={() => editor.chain().focus().undo().run()} disabled={!s.canUndo}>↶</Btn>
      <Btn label="Rehacer" onClick={() => editor.chain().focus().redo().run()} disabled={!s.canRedo}>↷</Btn>
    </div>
  );
}

export function RichEditor({ initialHtml, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      Placeholder.configure({ placeholder: "Escriba aquí el cuerpo de la publicación…" }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "tiptap prose prose-neutral max-w-none px-4 py-4 prose-headings:font-display prose-a:text-rojo prose-img:rounded-lg",
        "aria-label": "Cuerpo de la publicación",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImage(file);
      const alt = window.prompt("Describa la imagen (para accesibilidad):", "") ?? "";
      editor.chain().focus().setImage({ src: url, alt }).run();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-md border border-neutral-300 bg-white">
      {editor ? (
        <Toolbar editor={editor} onImage={() => fileRef.current?.click()} uploading={uploading} />
      ) : (
        <div className="h-12 border-b border-neutral-200" />
      )}
      <EditorContent editor={editor} />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      {error && <p role="alert" className="px-4 pb-3 text-sm text-rojo">{error}</p>}
    </div>
  );
}
