"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { localeNames, locales } from "@/i18n/routing";
import { eur, quoteTotals } from "@/lib/quote";
import { saveQuote } from "../../../actions";

const kinds = ["flight", "hotel", "package", "visa", "transfer", "insurance", "other"] as const;
type Item = { kind: (typeof kinds)[number]; title: string; detail: string; qty: number; unitPrice: number };

export type QuoteDraft = {
  id?: string;
  inquiryId?: string;
  locale: string;
  customer: { name: string; phone: string; email?: string };
  title: string;
  route?: string;
  departDate?: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  items: { kind: Item["kind"]; title: string; detail?: string; qty: number; unitPrice: number }[];
  discount?: number;
  included: string[];
  notes?: string;
  internalNotes?: string;
  validUntil: string;
  depositPercent: number;
};

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2 outline-none focus:border-ink";

export function QuoteEditor({ draft }: { draft: QuoteDraft }) {
  const [state, action, saving] = useActionState(saveQuote, {});
  const [items, setItems] = useState<Item[]>(
    draft.items.length ? draft.items.map((i) => ({ ...i, detail: i.detail ?? "" })) : [{ kind: "flight", title: "", detail: "", qty: 1, unitPrice: 0 }],
  );
  const [pax, setPax] = useState({ adults: draft.adults, children: draft.children, infants: draft.infants });
  const [discount, setDiscount] = useState(draft.discount ?? 0);
  const [deposit, setDeposit] = useState(draft.depositPercent);

  const totals = quoteTotals({ items, discount, ...pax, depositPercent: deposit });
  const update = (i: number, patch: Partial<Item>) => setItems((xs) => xs.map((x, n) => (n === i ? { ...x, ...patch } : x)));

  return (
    <form action={action} className="grid gap-6">
      {draft.id && <input type="hidden" name="id" value={draft.id} />}
      {draft.inquiryId && <input type="hidden" name="inquiryId" value={draft.inquiryId} />}

      <section className="grid gap-4 rounded-xl border border-line bg-card p-5 sm:grid-cols-3">
        <p className="text-sm font-medium sm:col-span-3">Customer</p>
        <label className="grid gap-1.5 text-sm">
          Name
          <input name="customer.name" required defaultValue={draft.customer.name} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Phone / WhatsApp
          <input name="customer.phone" required defaultValue={draft.customer.phone} className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Quote language
          <select name="locale" defaultValue={draft.locale} className={input}>
            {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Email <span className="text-xs text-muted">optional</span>
          <input name="customer.email" type="email" defaultValue={draft.customer.email} className={input} />
        </label>
      </section>

      <section className="grid gap-4 rounded-xl border border-line bg-card p-5 sm:grid-cols-6">
        <p className="text-sm font-medium sm:col-span-6">Trip</p>
        <label className="grid gap-1.5 text-sm sm:col-span-4">
          Title the customer sees
          <input name="title" required defaultValue={draft.title} placeholder="Umrah, 10 nights — family of 4" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Route <span className="text-xs text-muted">optional</span>
          <input name="route" defaultValue={draft.route} placeholder="Barcelona → Jeddah → Barcelona" className={input} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Departure
          <input name="departDate" type="date" defaultValue={draft.departDate} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Return
          <input name="returnDate" type="date" defaultValue={draft.returnDate} className={input} />
        </label>
        <div className="grid grid-cols-3 gap-2 sm:col-span-2">
          {(["adults", "children", "infants"] as const).map((k) => (
            <label key={k} className="grid gap-1.5 text-sm capitalize">
              {k}
              <input name={k} type="number" min={k === "adults" ? 1 : 0} value={pax[k]}
                onChange={(e) => setPax({ ...pax, [k]: Number(e.target.value) || 0 })} className={`${input} tabular`} />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <p className="text-sm font-medium">Price lines</p>
        <p className="mt-1 text-xs text-muted">Keep it to the lines the customer needs to decide: flights, hotel or package, visa, transfers. Put details like hotel names or baggage in the small text.</p>
        <div className="mt-4 grid gap-3">
          {items.map((it, i) => (
            <div key={i} className="grid gap-2 rounded-lg border border-line bg-paper p-3 sm:grid-cols-[8rem_1fr_4.5rem_7rem_6rem_auto] sm:items-start">
              <select name="item.kind" value={it.kind} onChange={(e) => update(i, { kind: e.target.value as Item["kind"] })} className={`${input} bg-card capitalize`}>
                {kinds.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
              <div className="grid gap-2">
                <input name="item.title" value={it.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Return flight Barcelona – Jeddah" className={`${input} bg-card`} />
                <input name="item.detail" value={it.detail} onChange={(e) => update(i, { detail: e.target.value })} placeholder="Saudia, 23 kg bag, 14 → 24 Mar (optional)" className={`${input} bg-card text-sm`} />
              </div>
              <input name="item.qty" type="number" min={1} value={it.qty} onChange={(e) => update(i, { qty: Number(e.target.value) || 0 })} aria-label="Quantity" className={`${input} tabular bg-card`} />
              <input name="item.unitPrice" type="number" min={0} step="0.01" value={it.unitPrice} onChange={(e) => update(i, { unitPrice: Number(e.target.value) || 0 })} aria-label="Unit price in euros" className={`${input} tabular bg-card`} />
              <p className="tabular py-2 text-end text-sm font-medium">{eur(it.qty * it.unitPrice, "en")}</p>
              <button type="button" onClick={() => setItems((xs) => xs.filter((_, n) => n !== i))} disabled={items.length === 1} aria-label="Remove line" className="justify-self-end rounded-md p-2 text-muted hover:bg-sand hover:text-red-700 disabled:opacity-25">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setItems((xs) => [...xs, { kind: "other", title: "", detail: "", qty: 1, unitPrice: 0 }])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-ink">
          <Plus size={15} /> Add line
        </button>

        <div className="mt-6 ms-auto grid max-w-sm gap-2 border-t border-line pt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted">Subtotal</span>
            <span className="tabular">{eur(totals.subtotal, "en")}</span>
          </div>
          <label className="flex items-center justify-between gap-3">
            <span className="text-muted">Discount (€)</span>
            <input name="discount" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} className={`${input} tabular w-28 py-1.5 text-end`} />
          </label>
          <div className="flex items-center justify-between gap-3 font-display text-lg font-semibold">
            <span>Total</span>
            <span className="tabular">{eur(totals.total, "en")}</span>
          </div>
          {totals.perPerson !== undefined && <p className="text-end text-xs text-muted">≈ {eur(totals.perPerson, "en")} per person</p>}
          <label className="flex items-center justify-between gap-3">
            <span className="text-muted">Deposit (%)</span>
            <input name="depositPercent" type="number" min={0} max={100} value={deposit} onChange={(e) => setDeposit(Number(e.target.value) || 0)} className={`${input} tabular w-28 py-1.5 text-end`} />
          </label>
          {totals.deposit !== undefined && <p className="text-end text-xs text-muted">{eur(totals.deposit, "en")} to confirm</p>}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-line bg-card p-5 sm:grid-cols-2">
        <label className="grid content-start gap-1.5 text-sm">
          Included — one per line
          <textarea name="included" rows={6} defaultValue={draft.included.join("\n")} placeholder={"Visa processing\nHotel 5 min from the Haram\nAirport transfers"} className={input} />
        </label>
        <div className="grid content-start gap-4">
          <label className="grid gap-1.5 text-sm">
            Note to the customer <span className="text-xs text-muted">optional</span>
            <textarea name="notes" rows={3} defaultValue={draft.notes} className={input} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Internal note <span className="text-xs text-muted">only you see this</span>
            <textarea name="internalNotes" rows={2} defaultValue={draft.internalNotes} className={input} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Valid until
            <input name="validUntil" type="date" required defaultValue={draft.validUntil} className={`${input} w-48`} />
          </label>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <button disabled={saving} className="rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
          {saving ? "Saving…" : draft.id ? "Save changes" : "Create quote"}
        </button>
        {state.saved && !saving && <span className="text-sm text-accent">Saved. The preview below is updated.</span>}
        {state.error && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
