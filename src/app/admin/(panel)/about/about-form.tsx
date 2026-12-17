"use client";

import { useActionState, useState } from "react";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { saveAbout } from "../../actions";
import { ImageField } from "../image-field";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";

type About = { name: string; role: string; photo: string; since: string; yearsExperience: number; text: Record<string, string> };

export function AboutForm({ about }: { about: About }) {
  const [state, action, saving] = useActionState(saveAbout, {});
  const [tab, setTab] = useState<Locale>("en");
  return (
    <form action={action} className="mt-8 grid max-w-3xl gap-6">
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <ImageField defaultValue={about.photo} required={false} />
          <p className="mt-2 text-xs text-muted">Portrait works best (4:5). Leave empty to show the logo instead.</p>
        </div>
        <label className="grid gap-1.5 text-sm">
          Name
          <input name="name" required defaultValue={about.name} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Role
          <input name="role" defaultValue={about.role} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Founded
          <input name="since" defaultValue={about.since} placeholder="January 2024" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Years in travel
          <input name="yearsExperience" type="number" min={0} defaultValue={about.yearsExperience} className={`${input} tabular`} />
        </label>
      </section>
      <section className="rounded-xl border border-line bg-card p-6">
        <div className="flex flex-wrap gap-1">
          {locales.map((l) => (
            <button key={l} type="button" onClick={() => setTab(l)}
              className={`rounded-lg px-3 py-1.5 text-sm ${tab === l ? "bg-ink text-paper" : "text-muted hover:bg-paper"}`}>
              {localeNames[l]}
            </button>
          ))}
        </div>
        {locales.map((l) => (
          <label key={l} hidden={tab !== l} className="mt-4 grid gap-1.5 text-sm" dir={l === "ur" || l === "ar" ? "rtl" : "ltr"}>
            Story — leave a blank line between paragraphs
            <textarea name={`text.${l}`} rows={9} defaultValue={about.text[l]} className={`${input} leading-relaxed`} />
          </label>
        ))}
      </section>
      <div className="flex items-center gap-4">
        <button disabled={saving} className="rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
          {saving ? "Saving…" : "Save about section"}
        </button>
        {state.saved && !saving && <span className="text-sm text-accent">Saved.</span>}
        {state.error && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
