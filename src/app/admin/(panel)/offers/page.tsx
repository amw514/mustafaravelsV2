import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { api, fetchQuery } from "@/lib/convex-server";
import { requireAdmin } from "../../actions";

export default async function Offers() {
  const secret = await requireAdmin();
  const rows = await fetchQuery(api.admin.listOffers, { secret });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Offers</h1>
        <Link href="/admin/offers/new" className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">
          <Plus size={16} /> New offer
        </Link>
      </div>
      <p className="mt-2 max-w-xl text-sm text-muted">Shown in “Current offers” on the home page. Offers past their end date hide automatically.</p>
      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {rows.map((o) => {
          const expired = !!o.validUntil && o.validUntil < today;
          return (
            <li key={o._id}>
              <Link href={`/admin/offers/${o._id}`} className="flex items-center gap-4 p-4 hover:bg-paper">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                  <Image src={o.image} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.text.en?.title}</p>
                  <p className="text-sm text-muted">
                    {o.priceEur !== undefined ? `from €${o.priceEur}` : "no price"}
                    {o.validUntil && ` · until ${o.validUntil}`}
                  </p>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-xs ${expired ? "bg-amber-100 text-amber-900" : o.published ? "bg-accent-soft text-accent" : "bg-sand text-muted"}`}>
                  {expired ? "Expired" : o.published ? "Live" : "Draft"}
                </span>
              </Link>
            </li>
          );
        })}
        {rows.length === 0 && <li className="p-8 text-center text-muted">No offers yet.</li>}
      </ul>
    </>
  );
}
