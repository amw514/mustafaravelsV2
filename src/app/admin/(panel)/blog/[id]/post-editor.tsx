"use client";

import { useActionState, useState } from "react";
import type { Doc } from "../../../../../../convex/_generated/dataModel";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { savePost } from "../../../actions";
import { ImageField } from "../../image-field";
import { ArticleEditor } from "../../article-editor";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";

export function PostEditor({ post }: { post: Doc<"posts"> | null }) {
  const [state, action, saving] = useActionState(savePost, {});
  const [tab, setTab] = useState<Locale>("en");
  return (
    <form action={action} className="mt-8 grid max-w-4xl gap-6">
      {post && <input type="hidden" name="id" value={post._id} />}
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <ImageField defaultValue={post?.cover} />
        </div>
        <label className="grid gap-1.5 text-sm">
          Slug (URL)
          <input name="slug" required defaultValue={post?.slug} placeholder="umrah-packing-checklist" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Author
          <input name="author" required defaultValue={post?.author ?? "Ghulam Mustafa Haidry"} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Date <span className="text-xs text-muted">a future date schedules the post</span>
          <input name="date" type="date" required defaultValue={post?.date ?? new Date().toISOString().slice(0, 10)} className={input} />
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={post?.published ?? false} /> Published
        </label>
      </section>

      <section className="rounded-xl border border-line bg-card p-6">
        <div className="flex flex-wrap gap-1">
          {locales.map((l) => (
            <button key={l} type="button" onClick={() => setTab(l)}
              className={`rounded-lg px-3 py-1.5 text-sm ${tab === l ? "bg-ink text-paper" : "text-muted hover:bg-paper"}`}>
              {localeNames[l]}
              {l !== "en" && !post?.text[l] && <span className="ms-1 text-amber-600">•</span>}
            </button>
          ))}
        </div>
        {locales.map((l) => (
          <div key={l} hidden={tab !== l} dir={l === "ur" || l === "ar" ? "rtl" : "ltr"} className="mt-5 grid gap-4">
            <label className="grid gap-1.5 text-sm">
              Title {l === "en" && <span className="text-muted">(required)</span>}
              <input name={`${l}.title`} defaultValue={post?.text[l]?.title} className={input} />
            </label>
            <label className="grid gap-1.5 text-sm">
              Short summary <span className="text-xs text-muted">shown on cards and in Google</span>
              <textarea name={`${l}.excerpt`} rows={2} defaultValue={post?.text[l]?.excerpt} className={input} />
            </label>
            <div className="grid gap-1.5 text-sm">
              Article
              <ArticleEditor name={`${l}.body`} initial={post?.text[l]?.body ?? ""} dir={l === "ur" || l === "ar" ? "rtl" : "ltr"} />
            </div>
          </div>
        ))}
        <p className="mt-3 text-xs text-muted">Languages left empty show the English post.</p>
      </section>

      <div className="flex items-center gap-4">
        <button disabled={saving} className="rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
          {saving ? "Saving…" : "Save post"}
        </button>
        {state.saved && !saving && <span className="text-sm text-accent">Saved.</span>}
        {state.error && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
