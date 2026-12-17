"use client";

import { useActionState, useState, useTransition } from "react";
import { Languages } from "lucide-react";
import type { Doc } from "../../../../../../convex/_generated/dataModel";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { savePackage } from "../../../actions";
import { translatePackageText } from "../../../translate";
import { roomTypes } from "@/lib/trip-request";
import { ImageField } from "../../image-field";

type Text = { title: string; summary: string; features: string };

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";

export function PackageEditor({ pkg }: { pkg: Doc<"packages"> | null }) {
  const [state, action, saving] = useActionState(savePackage, {});
  const [tab, setTab] = useState<Locale>("en");
  const [texts, setTexts] = useState<Record<Locale, Text>>(() =>
    Object.fromEntries(
      locales.map((l) => {
        const t = pkg?.text[l];
        return [l, { title: t?.title ?? "", summary: t?.summary ?? "", features: t?.features.join("\n") ?? "" }];
      }),
    ) as Record<Locale, Text>,
  );
  const [translating, startTranslate] = useTransition();
  const [translateError, setTranslateError] = useState<string>();

  const set = (l: Locale, k: keyof Text, v: string) =>
    setTexts((s) => ({ ...s, [l]: { ...s[l], [k]: v } }));

  function translate(targets: Locale[]) {
    setTranslateError(undefined);
    const en = texts.en;
    startTranslate(async () => {
      const res = await translatePackageText(
        { title: en.title, summary: en.summary, features: en.features.split("\n").filter(Boolean) },
        targets,
      );
      if ("error" in res) return setTranslateError(res.error);
      setTexts((s) => {
        const next = { ...s };
        for (const [l, t] of Object.entries(res.translations)) {
          next[l as Locale] = { title: t.title, summary: t.summary, features: t.features.join("\n") };
        }
        return next;
      });
    });
  }

  const missing = locales.filter((l) => l !== "en" && !texts[l].title);

  return (
    <form action={action} className="mt-8 grid max-w-3xl gap-8">
      {pkg && <input type="hidden" name="id" value={pkg._id} />}

      <section className="grid gap-4 rounded-2xl border border-line bg-card p-6 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          Slug (URL)
          <input name="slug" required defaultValue={pkg?.slug} placeholder="umrah-economy" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Category
          <select name="category" defaultValue={pkg?.category ?? "umrah"} className={input}>
            <option value="umrah">Umrah</option>
            <option value="hajj">Hajj</option>
            <option value="ziarat">Ziarat</option>
            <option value="tour">Tour</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">
          &ldquo;From&rdquo; price per person (€)
          <input name="priceEur" type="number" min={0} required defaultValue={pkg?.priceEur} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Nights
          <input name="nights" type="number" min={0} required defaultValue={pkg?.nights ?? 7} className={input} />
        </label>
        <div className="sm:col-span-2">
          <ImageField defaultValue={pkg?.image} />
        </div>
        <label className="grid gap-1.5 text-sm">
          Departs from
          <input name="departureCity" defaultValue={pkg?.departureCity ?? "Barcelona"} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Sort order
          <input name="order" type="number" defaultValue={pkg?.order ?? 0} className={input} />
        </label>
        <div className="flex items-end gap-6 pb-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="published" defaultChecked={pkg?.published ?? true} /> Published
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={pkg?.featured ?? false} /> Featured
          </label>
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl border border-line bg-card p-6 sm:grid-cols-2">
        <div>
          <p className="text-sm font-medium">Price per person by room</p>
          <p className="mt-1 text-xs text-muted">Leave empty for rooms you don&apos;t offer. Shown as a table on the package page.</p>
          <div className="mt-3 grid gap-2">
            {roomTypes.map((r) => (
              <label key={r} className="grid grid-cols-[4rem_auto_1fr] items-center gap-2 text-sm">
                <span className="capitalize">{r}</span>
                <span className="text-muted">€</span>
                <span>
                  <input
                    name={`price.${r}`}
                    type="number"
                    min={0}
                    defaultValue={pkg?.priceOptions?.find((o) => o.room === r)?.priceEur}
                    className={`${input} w-32 tabular`}
                  />
                </span>
              </label>
            ))}
          </div>
        </div>
        <label className="grid content-start gap-1.5 text-sm">
          <span className="font-medium">Departure dates</span>
          <span className="text-xs text-muted">One per line, as YYYY-MM-DD. Past dates are hidden on the site.</span>
          <textarea
            name="departures"
            rows={6}
            defaultValue={pkg?.departures?.join("\n")}
            placeholder={"2027-03-14\n2027-04-02"}
            className={`${input} tabular`}
          />
        </label>
      </section>

      <section className="rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {locales.map((l) => (
              <button
                type="button"
                key={l}
                onClick={() => setTab(l)}
                className={`rounded-lg px-3 py-1.5 text-sm ${tab === l ? "bg-ink text-paper" : "text-muted hover:bg-paper"}`}
              >
                {localeNames[l]}
                {l !== "en" && !texts[l].title && <span className="ms-1 text-amber-600">•</span>}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={translating || !texts.en.title}
            onClick={() => translate(tab === "en" ? missing.length ? missing : locales.filter((l) => l !== "en") : [tab])}
            className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-ink disabled:opacity-50"
          >
            <Languages size={15} />
            {translating
              ? "Translating…"
              : tab === "en"
                ? missing.length ? `Translate to ${missing.length} missing` : "Re-translate all"
                : `Translate to ${localeNames[tab]}`}
          </button>
        </div>
        {translateError && <p className="mt-3 text-sm text-red-700">{translateError}</p>}

        {locales.map((l) => (
          <div key={l} hidden={tab !== l} dir={l === "ur" || l === "ar" ? "rtl" : "ltr"} className="mt-5 grid gap-4">
            <label className="grid gap-1.5 text-sm">
              Title {l === "en" && <span className="text-muted">(required)</span>}
              <input name={`${l}.title`} value={texts[l].title} onChange={(e) => set(l, "title", e.target.value)} className={input} />
            </label>
            <label className="grid gap-1.5 text-sm">
              Summary
              <textarea name={`${l}.summary`} rows={2} value={texts[l].summary} onChange={(e) => set(l, "summary", e.target.value)} className={input} />
            </label>
            <label className="grid gap-1.5 text-sm">
              What&apos;s included — one per line
              <textarea name={`${l}.features`} rows={6} value={texts[l].features} onChange={(e) => set(l, "features", e.target.value)} className={input} />
            </label>
          </div>
        ))}
        <p className="mt-4 text-xs text-muted">Languages left empty show the English text on the site.</p>
      </section>

      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button disabled={saving} className="justify-self-start rounded-full bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
        {saving ? "Saving…" : "Save package"}
      </button>
    </form>
  );
}
