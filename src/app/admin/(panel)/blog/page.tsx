import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { api, fetchQuery } from "@/lib/convex-server";
import { locales } from "@/i18n/routing";
import { requireAdmin } from "../../actions";

export default async function BlogAdmin() {
  const secret = await requireAdmin();
  const rows = await fetchQuery(api.admin.listPosts, { secret });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Blog</h1>
        <Link href="/admin/blog/new" className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">
          <Plus size={16} /> New post
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {rows.map((p) => {
          const state = !p.published ? "Draft" : p.date > today ? "Scheduled" : "Live";
          return (
            <li key={p._id}>
              <Link href={`/admin/blog/${p._id}`} className="flex items-center gap-4 p-4 hover:bg-paper">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-sand">
                  {p.cover && <Image src={p.cover} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.text.en?.title}</p>
                  <p className="tabular text-sm text-muted">{p.date} · /blog/{p.slug}</p>
                </div>
                <div className="hidden gap-1 sm:flex">
                  {locales.map((l) => (
                    <span key={l} className={`rounded px-1.5 py-0.5 text-[11px] uppercase ${p.text[l] ? "bg-accent-soft text-accent" : "bg-sand text-muted line-through"}`}>{l}</span>
                  ))}
                </div>
                <span className={`rounded-md px-2 py-0.5 text-xs ${state === "Live" ? "bg-accent-soft text-accent" : state === "Scheduled" ? "bg-sky-100 text-sky-900" : "bg-sand text-muted"}`}>{state}</span>
              </Link>
            </li>
          );
        })}
        {rows.length === 0 && <li className="p-8 text-center text-muted">No posts yet.</li>}
      </ul>
    </>
  );
}
