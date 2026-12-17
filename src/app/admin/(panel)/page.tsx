import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api, fetchQuery } from "@/lib/convex-server";
import { requireAdmin, seedCatalogue } from "../actions";

const ago = (ms: number) => {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
};

export default async function Overview() {
  const secret = await requireAdmin();
  const s = await fetchQuery(api.admin.stats, { secret });

  const cards = [
    { label: "New requests", value: s.newInquiries, href: "/admin/inquiries?status=new", hot: s.newInquiries > 0 },
    { label: "Quotes waiting for an answer", value: s.quotesWaiting, href: "/admin/quotes" },
    { label: "Booked", value: s.booked + s.quotesAccepted, href: "/admin/inquiries?status=booked" },
    { label: "Live packages", value: `${s.published}/${s.packages}`, href: "/admin/packages" },
  ];


  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Overview</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-xl border p-5 transition hover:border-ink ${c.hot ? "border-amber-300 bg-amber-50" : "border-line bg-card"}`}>
            <p className="text-sm text-muted">{c.label}</p>
            <p className="tabular mt-2 text-3xl font-semibold tracking-tight">{c.value}</p>
          </Link>
        ))}
      </div>

      {s.packages === 0 && (
        <form action={seedCatalogue} className="mt-8 rounded-xl border border-dashed border-line p-6">
          <p className="text-sm text-muted">The catalogue is empty. Load the packages from the old website to start.</p>
          <button className="mt-4 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-paper">Import original packages</button>
        </form>
      )}

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Needs a reply</h2>
            <Link href="/admin/inquiries?status=new" className="text-sm text-muted hover:text-ink">All requests</Link>
          </div>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {s.needsReply.map((q) => (
              <li key={q._id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{q.name} <span className="font-normal capitalize text-muted">· {q.service}{q.to ? ` · ${q.to}` : ""}</span></p>
                  <p className="tabular text-xs text-muted">{q.ref ?? "—"} · {ago(q._creationTime)} · {q.phone}</p>
                </div>
                <a href={`https://wa.me/${q.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-whatsapp px-3 py-1.5 text-xs font-medium text-white">WhatsApp</a>
                <Link href={`/admin/quotes/new?inquiry=${q._id}`} className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-paper">Create quote</Link>
              </li>
            ))}
            {s.needsReply.length === 0 && <li className="p-6 text-center text-sm text-muted">All caught up.</li>}
          </ul>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Quotes waiting for an answer</h2>
            <Link href="/admin/quotes" className="text-sm text-muted hover:text-ink">All quotes</Link>
          </div>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {s.waitingQuotes.map((q) => (
              <li key={q._id}>
                <Link href={`/admin/quotes/${q._id}`} className="flex items-center gap-3 p-4 hover:bg-paper">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{q.title}</p>
                    <p className="tabular text-xs text-muted">{q.ref} · {q.customer} · valid until {q.validUntil}</p>
                  </div>
                  <span className={`rounded-md px-2 py-0.5 text-xs ${q.viewedAt ? "bg-accent-soft text-accent" : "bg-sand text-muted"}`}>
                    {q.viewedAt ? `Opened ${ago(q.viewedAt)}` : "Not opened"}
                  </span>
                  <ArrowRight size={15} className="text-muted" />
                </Link>
              </li>
            ))}
            {s.waitingQuotes.length === 0 && <li className="p-6 text-center text-sm text-muted">No open quotes.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
