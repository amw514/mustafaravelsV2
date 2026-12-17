import Link from "next/link";
import { Plus } from "lucide-react";
import { api, fetchQuery } from "@/lib/convex-server";
import { eur, quoteTotals } from "@/lib/quote";
import { requireAdmin } from "../../actions";

const badge: Record<string, string> = {
  draft: "bg-sand text-muted",
  sent: "bg-sky-100 text-sky-900",
  accepted: "bg-accent-soft text-accent",
  declined: "bg-red-50 text-red-800",
};

export default async function Quotes() {
  const secret = await requireAdmin();
  const rows = await fetchQuery(api.admin.listQuotes, { secret });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Quotes</h1>
        <Link href="/admin/quotes/new" className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">
          <Plus size={16} /> New quote
        </Link>
      </div>
      <p className="mt-2 max-w-xl text-sm text-muted">Tip: open an inquiry and press “Create quote” to start with the customer’s details filled in.</p>
      <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-line text-start text-xs text-muted">
            <tr>
              <th className="p-3 text-start font-normal">Quote</th>
              <th className="p-3 text-start font-normal">Customer</th>
              <th className="p-3 text-end font-normal">Total</th>
              <th className="p-3 text-start font-normal">Valid until</th>
              <th className="p-3 text-start font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((q) => {
              const expired = q.validUntil < today && q.status !== "accepted";
              return (
                <tr key={q._id} className="hover:bg-paper">
                  <td className="p-3">
                    <Link href={`/admin/quotes/${q._id}`} className="font-medium hover:underline">{q.title}</Link>
                    <span className="tabular block text-xs text-muted">{q.ref}</span>
                  </td>
                  <td className="p-3">{q.customer.name}<span className="block text-xs text-muted">{q.customer.phone}</span></td>
                  <td className="tabular p-3 text-end font-medium">{eur(quoteTotals(q).total, "en")}</td>
                  <td className={`tabular p-3 ${expired ? "text-amber-700" : ""}`}>{q.validUntil}</td>
                  <td className="p-3">
                    <span className={`rounded-md px-2 py-0.5 text-xs capitalize ${badge[q.status]}`}>{q.status}</span>
                    {q.viewedAt && <span className="ms-2 text-xs text-muted">viewed</span>}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-muted">No quotes yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
