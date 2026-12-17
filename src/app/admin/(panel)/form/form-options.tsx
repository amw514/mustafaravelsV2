"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { roomTypes, services as allServices, type FormConfig, type Service } from "@/lib/trip-request";
import { saveFormOptions } from "../../actions";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";
const labels: Record<Service, string> = {
  umrah: "Umrah", hajj: "Hajj", ziarat: "Ziarat", flights: "Flights", hotel: "Hotel",
  visa: "Visa", holiday: "Holiday", other: "Something else",
};

export function FormOptions({
  form,
  quotes,
}: {
  form: FormConfig;
  quotes: { validityDays: number; depositPercent: number; terms: string };
}) {
  const [state, action, saving] = useActionState(saveFormOptions, {});
  // Enabled services first (in their order), then the disabled ones.
  const [order, setOrder] = useState<Service[]>([...form.services, ...allServices.filter((s) => !form.services.includes(s))]);
  const [enabled, setEnabled] = useState(new Set(form.services));

  const move = (i: number, d: -1 | 1) =>
    setOrder((o) => {
      const n = [...o];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  return (
    <form action={action} className="mt-8 grid max-w-3xl gap-6">
      <input type="hidden" name="serviceOrder" value={order.join(",")} />
      <section className="rounded-xl border border-line bg-card p-6">
        <p className="text-sm font-medium">Services customers can choose</p>
        <p className="mt-1 text-xs text-muted">Unticked services disappear from the form and the search tabs. Use the arrows to set the order.</p>
        <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
          {order.map((s, i) => (
            <li key={s} className="flex items-center gap-3 px-3 py-2">
              <label className="flex flex-1 items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="services"
                  value={s}
                  checked={enabled.has(s)}
                  onChange={(e) =>
                    setEnabled((prev) => {
                      const n = new Set(prev);
                      if (e.target.checked) n.add(s);
                      else n.delete(s);
                      return n;
                    })
                  }
                />
                {labels[s]}
              </label>
              <button type="button" aria-label={`Move ${labels[s]} up`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1 text-muted hover:bg-sand disabled:opacity-25">
                <ArrowUp size={15} />
              </button>
              <button type="button" aria-label={`Move ${labels[s]} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)} className="rounded p-1 text-muted hover:bg-sand disabled:opacity-25">
                <ArrowDown size={15} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-5 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <label className="grid content-start gap-1.5 text-sm">
          Departure cities — one per line
          <textarea name="departureCities" rows={5} defaultValue={form.departureCities.join("\n")} className={input} />
          <span className="text-xs text-muted">Suggested in the “From” field. Customers can still type another city.</span>
        </label>
        <div className="grid content-start gap-4">
          <fieldset>
            <legend className="text-sm">Room types offered</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {roomTypes.map((r) => (
                <label key={r} className="flex items-center gap-1.5 text-sm capitalize">
                  <input type="checkbox" name="rooms" value={r} defaultChecked={form.rooms.includes(r)} /> {r}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="grid gap-1.5 text-sm">
            Max travellers per request
            <input name="maxTravellers" type="number" min={1} max={99} defaultValue={form.maxTravellers} className={`${input} tabular w-28`} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="requireEmail" defaultChecked={form.requireEmail} /> Require an email address
          </label>
        </div>
      </section>

      <section className="grid gap-5 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <p className="text-sm font-medium sm:col-span-2">Quote defaults</p>
        <label className="grid gap-1.5 text-sm">
          Quotes valid for (days)
          <input name="validityDays" type="number" min={1} defaultValue={quotes.validityDays} className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Deposit to confirm (%)
          <input name="depositPercent" type="number" min={0} max={100} defaultValue={quotes.depositPercent} className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Terms shown at the bottom of every quote
          <textarea name="terms" rows={4} defaultValue={quotes.terms} className={input} />
        </label>
      </section>

      <div className="flex items-center gap-4">
        <button disabled={saving} className="rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
          {saving ? "Saving…" : "Save"}
        </button>
        {state.saved && !saving && <span className="text-sm text-accent">Saved.</span>}
        {state.error && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
