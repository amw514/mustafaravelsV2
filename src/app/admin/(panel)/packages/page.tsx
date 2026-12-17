import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { api, fetchQuery } from "@/lib/convex-server";
import { locales } from "@/i18n/routing";
import { requireAdmin } from "../../actions";

export default async function Packages() {
  const secret = await requireAdmin();
  const rows = await fetchQuery(api.admin.listPackages, { secret });
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Packages</h1>
        <Link href="/admin/packages/new" className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper">
          <Plus size={16} /> New
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {rows.map((p) => (
          <li key={p._id}>
            <Link href={`/admin/packages/${p._id}`} className="flex items-center gap-4 p-4 hover:bg-paper">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-line">
                <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.text.en?.title}</p>
                <p className="text-sm capitalize text-muted">
                  {p.category} · €{p.priceEur} · {p.nights} nights
                </p>
              </div>
              <div className="hidden gap-1 sm:flex">
                {locales.map((l) => (
                  <span key={l} className={`rounded px-1.5 py-0.5 text-[11px] uppercase ${p.text[l] ? "bg-accent-soft text-accent" : "bg-line text-muted line-through"}`}>
                    {l}
                  </span>
                ))}
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs ${p.published ? "bg-accent-soft text-accent" : "bg-line text-muted"}`}>
                {p.published ? "Live" : "Draft"}
              </span>
            </Link>
          </li>
        ))}
        {rows.length === 0 && <li className="p-8 text-center text-muted">No packages yet.</li>}
      </ul>
    </>
  );
}
