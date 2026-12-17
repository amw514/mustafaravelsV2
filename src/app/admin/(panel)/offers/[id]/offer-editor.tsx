"use client";

import { useActionState, useState } from "react";
import type { Doc } from "../../../../../../convex/_generated/dataModel";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { services } from "@/lib/trip-request";
import { saveOffer } from "../../../actions";
import { ImageField } from "../../image-field";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";

export function OfferEditor({ offer }: { offer: Doc<"offers"> | null }) {
  const [state, action, saving] = useActionState(saveOffer, {});
  const [tab, setTab] = useState<Locale>("en");
  return (
    <form action={action} className="mt-8 grid max-w-3xl gap-8">
      {offer && <input type="hidden" name="id" value={offer._id} />}
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <ImageField defaultValue={offer?.image} />
        </div>
        <label className="grid gap-1.5 text-sm">
          Price from (€) <span className="text-xs text-muted">optional</span>
          <input name="priceEur" type="number" min={0} defaultValue={offer?.priceEur} className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Valid until <span className="text-xs text-muted">optional — hides itself after</span>
          <input name="validUntil" type="date" defaultValue={offer?.validUntil} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Request type
          <select name="service" defaultValue={offer?.service ?? "flights"} className={input}>
            {services.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">
          Sort order
          <input name="order" type="number" defaultValue={offer?.order ?? 0} className={input} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={offer?.published ?? true} /> Published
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
          <div key={l} hidden={tab !== l} dir={l === "ur" || l === "ar" ? "rtl" : "ltr"} className="mt-5 grid gap-4">
            <label className="grid gap-1.5 text-sm">
              Title {l === "en" && <span className="text-muted">(required)</span>}
              <input name={`${l}.title`} defaultValue={offer?.text[l]?.title} className={input} />
            </label>
            <label className="grid gap-1.5 text-sm">
              Short description
              <textarea name={`${l}.summary`} rows={2} defaultValue={offer?.text[l]?.summary} className={input} />
            </label>
          </div>
        ))}
        <p className="mt-4 text-xs text-muted">Languages left empty show the English text.</p>
      </section>

      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button disabled={saving} className="justify-self-start rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
        {saving ? "Saving…" : "Save offer"}
      </button>
    </form>
  );
}
