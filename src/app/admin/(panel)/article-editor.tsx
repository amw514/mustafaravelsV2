"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Pilcrow, Quote, Redo2, Underline, Undo2, Unlink,
} from "lucide-react";
import { docText, isDocJson, mdToDoc } from "@/lib/article-doc";
import { getUploadUrl, resolveUploadedFile } from "../actions";

/**
 * Visual article editor (TipTap). Keeps the body as TipTap JSON in a hidden
 * input called `name`, so it submits with the surrounding form.
 */
export function ArticleEditor({ name, initial, dir }: { name: string; initial: string; dir: "ltr" | "rtl" }) {
  const [json, setJson] = useState(() => (initial && isDocJson(initial) ? initial : initial ? JSON.stringify(mdToDoc(initial)) : ""));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const words = json ? docText(JSON.parse(json)).trim().split(/\s+/).filter(Boolean).length : 0;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, protocols: ["https", "mailto", "tel"] },
      }),
      Image.configure({ HTMLAttributes: { class: "article-img" } }),
      Placeholder.configure({ placeholder: "Start writing… Use the toolbar for headings, lists and photos." }),
    ],
    content: json ? JSON.parse(json) : undefined,
    editorProps: { attributes: { class: "article-editor min-h-96 px-5 py-4 outline-none", dir } },
    onUpdate: ({ editor }) => setJson(editor.isEmpty ? "" : JSON.stringify(editor.getJSON())),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        h2: e.isActive("heading", { level: 2 }),
        h3: e.isActive("heading", { level: 3 }),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        quote: e.isActive("blockquote"),
        link: e.isActive("link"),
        image: e.isActive("image"),
        imageAttrs: e.isActive("image") ? (e.getAttributes("image") as { alt?: string; title?: string }) : null,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      },
  });

  async function upload(file: File) {
    if (!editor) return;
    setError(undefined);
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    if (file.size > 8 * 1024 * 1024) return setError("Image is larger than 8 MB.");
    setUploading(true);
    try {
      const url = await getUploadUrl();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      const { storageId } = (await res.json()) as { storageId: string };
      const src = await resolveUploadedFile(storageId);
      if (!src) throw new Error("Could not get the image URL");
      editor.chain().focus().setImage({ src, alt: "", title: "" }).run();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function applyLink() {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|tel:|\/)/.test(url) ? url : `https://${url}` }).run();
    setLinkOpen(false);
    setLinkUrl("");
  }

  return (
    <div className="rounded-lg border border-line bg-paper focus-within:border-ink">
      <input type="hidden" name={name} value={json} />
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-line bg-card px-2 py-1.5" dir="ltr">
        <Btn label="Paragraph" active={!state?.h2 && !state?.h3} onClick={() => editor?.chain().focus().setParagraph().run()}><Pilcrow size={16} /></Btn>
        <Btn label="Heading" active={state?.h2} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={17} /></Btn>
        <Btn label="Subheading" active={state?.h3} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={17} /></Btn>
        <Sep />
        <Btn label="Bold" active={state?.bold} onClick={() => editor?.chain().focus().toggleBold().run()}><Bold size={16} /></Btn>
        <Btn label="Italic" active={state?.italic} onClick={() => editor?.chain().focus().toggleItalic().run()}><Italic size={16} /></Btn>
        <Btn label="Underline" active={state?.underline} onClick={() => editor?.chain().focus().toggleUnderline().run()}><Underline size={16} /></Btn>
        <Btn label="Link" active={state?.link || linkOpen} onClick={() => {
          setLinkUrl((editor?.getAttributes("link").href as string) ?? "");
          setLinkOpen((o) => !o);
        }}><Link2 size={16} /></Btn>
        {state?.link && <Btn label="Remove link" onClick={() => editor?.chain().focus().extendMarkRange("link").unsetLink().run()}><Unlink size={16} /></Btn>}
        <Sep />
        <Btn label="Bulleted list" active={state?.bullet} onClick={() => editor?.chain().focus().toggleBulletList().run()}><List size={16} /></Btn>
        <Btn label="Numbered list" active={state?.ordered} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></Btn>
        <Btn label="Quote" active={state?.quote} onClick={() => editor?.chain().focus().toggleBlockquote().run()}><Quote size={16} /></Btn>
        <Btn label="Divider" onClick={() => editor?.chain().focus().setHorizontalRule().run()}><Minus size={16} /></Btn>
        <Sep />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading || !editor}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-ink hover:bg-sand disabled:opacity-50">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} {uploading ? "Uploading…" : "Image"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <span className="ms-auto flex items-center gap-0.5">
          <Btn label="Undo" disabled={!state?.canUndo} onClick={() => editor?.chain().focus().undo().run()}><Undo2 size={16} /></Btn>
          <Btn label="Redo" disabled={!state?.canRedo} onClick={() => editor?.chain().focus().redo().run()}><Redo2 size={16} /></Btn>
        </span>
      </div>

      {linkOpen && (
        <div className="flex gap-2 border-b border-line bg-card px-3 py-2" dir="ltr">
          <input autoFocus value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLinkOpen(false); }}
            placeholder="https://… or /blog/…" className="flex-1 rounded-md border border-line bg-paper px-3 py-1.5 text-sm outline-none focus:border-ink" />
          <button type="button" onClick={applyLink} className="rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-paper">Apply</button>
        </div>
      )}

      {state?.image && editor && (
        <ImageBar key={`${state.imageAttrs?.title}|${state.imageAttrs?.alt}`} editor={editor} attrs={state.imageAttrs ?? {}} />
      )}

      <EditorContent editor={editor} />

      <div className="flex items-center justify-between rounded-b-lg border-t border-line bg-card px-3 py-1.5 text-xs text-muted" dir="ltr">
        <span>{error ? <span className="text-red-700">{error}</span> : "Tip: select text to make it bold or a link. Click a photo to add a caption."}</span>
        <span className="tabular">{words} words</span>
      </div>
    </div>
  );
}

function ImageBar({ editor, attrs }: { editor: Editor; attrs: { alt?: string; title?: string } }) {
  const [caption, setCaption] = useState(attrs.title ?? "");
  const [alt, setAlt] = useState(attrs.alt ?? "");
  const save = () => editor.chain().focus().updateAttributes("image", { title: caption, alt }).run();
  return (
    <div className="grid gap-2 border-b border-line bg-accent-soft/60 px-3 py-2 sm:grid-cols-[1fr_1fr_auto_auto]" dir="ltr">
      <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (shown under the photo)" className="rounded-md border border-line bg-paper px-3 py-1.5 text-sm outline-none focus:border-ink" />
      <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the photo (for screen readers and Google)" className="rounded-md border border-line bg-paper px-3 py-1.5 text-sm outline-none focus:border-ink" />
      <button type="button" onClick={save} className="rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-paper">Save</button>
      <button type="button" onClick={() => editor.chain().focus().deleteSelection().run()} className="rounded-md px-3 py-1.5 text-sm text-red-700 hover:bg-white/60">Remove photo</button>
    </div>
  );
}

function Btn({ label, active, disabled, onClick, children }: { label: string; active?: boolean | null; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={!!active} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={`grid size-8 place-items-center rounded-md transition-colors disabled:opacity-30 ${active ? "bg-ink text-paper" : "text-muted hover:bg-sand hover:text-ink"}`}>
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-line" aria-hidden />;
}
