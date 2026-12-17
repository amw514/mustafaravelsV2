"use client";

import { useActionState } from "react";
import { saveSettings } from "../../actions";

type Settings = {
  whatsapp: string;
  email: string;
  phones: string[];
  offices: { name: string; address: string }[];
  hours?: string;
  instagram?: string;
  facebook?: string;
};

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-ink";

type Legal = { companyName: string; taxId: string; registry?: string; address: string };

export function SettingsForm({ settings: s, legal }: { settings: Settings; legal: Legal }) {
  const [state, action, saving] = useActionState(saveSettings, {});
  const offices = [...s.offices, { name: "", address: "" }].slice(0, 4);
  return (
    <form action={action} className="mt-8 grid max-w-3xl gap-6">
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          WhatsApp number (receives requests)
          <input name="whatsapp" required defaultValue={s.whatsapp} placeholder="34611473217" className={`${input} tabular`} />
          <span className="text-xs text-muted">Country code + number, digits only.</span>
        </label>
        <label className="grid gap-1.5 text-sm">
          Email (receives requests)
          <input name="email" type="email" required defaultValue={s.email} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Phone numbers — one per line
          <textarea name="phones" rows={3} defaultValue={s.phones.join("\n")} className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Opening hours <span className="text-xs text-muted">optional</span>
          <textarea name="hours" rows={3} defaultValue={s.hours} placeholder="Mon–Sat 10:00–20:00" className={input} />
        </label>
      </section>
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6">
        <p className="text-sm font-medium">Offices</p>
        {offices.map((o, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[12rem_1fr]">
            <input name={`office${i}.name`} defaultValue={o.name} placeholder="Name, e.g. Sants" className={input} />
            <input name={`office${i}.address`} defaultValue={o.address} placeholder="Street, postcode, city" className={input} />
          </div>
        ))}
        <p className="text-xs text-muted">Clear an address to remove that office.</p>
      </section>
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          Instagram URL
          <input name="instagram" defaultValue={s.instagram} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          Facebook URL
          <input name="facebook" defaultValue={s.facebook} className={input} />
        </label>
      </section>
      <section className="grid gap-4 rounded-xl border border-line bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="text-sm font-medium">Company details for the legal pages</p>
          <p className="mt-1 text-xs text-muted">Shown in the Legal notice and Privacy policy. Spanish law requires the company name, tax ID (CIF) and registry data.</p>
        </div>
        <label className="grid gap-1.5 text-sm">
          Legal name
          <input name="legal.companyName" defaultValue={legal.companyName} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm">
          CIF / NIF
          <input name="legal.taxId" defaultValue={legal.taxId} placeholder="B12345678" className={`${input} tabular`} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Registered address
          <input name="legal.address" defaultValue={legal.address} className={input} />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Registry entry <span className="text-xs text-muted">optional, e.g. Registro Mercantil de Barcelona, Tomo …, Folio …, Hoja …</span>
          <input name="legal.registry" defaultValue={legal.registry} className={input} />
        </label>
      </section>

      <div className="flex items-center gap-4">
        <button disabled={saving} className="rounded-lg bg-ink px-6 py-3 font-medium text-paper disabled:opacity-60">
          {saving ? "Saving…" : "Save settings"}
        </button>
        {state.saved && !saving && <span className="text-sm text-accent">Saved.</span>}
        {state.error && <span className="text-sm text-red-700">{state.error}</span>}
      </div>
    </form>
  );
}
