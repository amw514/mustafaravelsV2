import Link from "next/link";
import { api, fetchQuery } from "@/lib/convex-server";
import { sortByPriority } from "@/lib/lead-priority";
import { requireAdmin, updateInquiry } from "../../actions";

const statuses = ["new", "contacted", "booked", "closed"] as const;

function travellers(q: { adults?: number; children?: number; infants?: number; travelers?: number }) {
  if (q.adults === undefined) return q.travelers ? `${q.travelers} pax` : undefined;
  return [`${q.adults} adults`, q.children && `${q.children} children`, q.infants && `${q.infants} infants`]
    .filter(Boolean)
    .join(", ");
}

const badge: Record<string, string> = {
  new: "bg-amber-100 text-amber-900",
  contacted: "bg-sky-100 text-sky-900",
  booked: "bg-accent-soft text-accent",
  closed: "bg-line text-muted",
};

export default async function Inquiries({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const secret = await requireAdmin();
  const { status } = await searchParams;
  const rows = await fetchQuery(api.admin.listInquiries, { secret, status });
  const sorted = sortByPriority(rows);

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Inquiries</h1>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {[undefined, ...statuses].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/inquiries?status=${s}` : "/admin/inquiries"}
            className={`rounded-full border px-3.5 py-1.5 capitalize ${status === s ? "border-ink bg-ink text-paper" : "border-line text-muted hover:border-ink"}`}
          >
            {s ?? "all"}
          </Link>
        ))}
      </div>

      {sorted.length === 0 ? (
        <p className="mt-10 text-muted">No inquiries yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {sorted.map((q) => (
            <li key={q._id} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {q.name}
                    <span className={`ms-2 rounded-full px-2 py-0.5 text-xs capitalize ${badge[q.status]}`}>{q.status}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {q.ref && <span className="tabular me-2 rounded bg-sand px-1.5 py-0.5 text-xs text-ink">{q.ref}</span>}
                    {[
                      q.service,
                      q.packageSlug,
                      q.room && `${q.room} room`,
                      travellers(q),
                      q.from && q.to ? `${q.from} → ${q.to}` : q.to,
                      [q.departDate, q.returnDate].filter(Boolean).join(" → ") || q.travelMonth,
                      q.flexible && "flexible dates",
                      q.channel && `via ${q.channel}`,
                      q.locale.toUpperCase(),
                      new Date(q._creationTime).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  <a href={`https://wa.me/${q.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] px-3.5 py-1.5 font-medium text-white">
                    WhatsApp
                  </a>
                  <Link href={`/admin/quotes/new?inquiry=${q._id}`} className="rounded-full bg-ink px-3.5 py-1.5 font-medium text-paper">
                    Create quote
                  </Link>
                  <a href={`tel:${q.phone}`} className="rounded-full border border-line px-3.5 py-1.5">
                    {q.phone}
                  </a>
                </div>
              </div>
              {q.message && <p className="mt-3 whitespace-pre-line text-sm">{q.message}</p>}
              {q.email && <p className="mt-1 text-sm text-muted">{q.email}</p>}

              <form action={updateInquiry} className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4">
                <input type="hidden" name="id" value={q._id} />
                <select name="status" defaultValue={q.status} className="rounded-lg border border-line bg-paper px-3 py-2 text-sm capitalize">
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input name="notes" defaultValue={q.notes ?? ""} placeholder="Internal note" className="min-w-48 flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-sm" />
                <button className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">Save</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
