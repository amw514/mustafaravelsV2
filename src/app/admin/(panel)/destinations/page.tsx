import { api, fetchQuery } from "@/lib/convex-server";
import { deleteDestination, requireAdmin, saveDestination } from "../../actions";
import { ImageField } from "../image-field";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2 outline-none focus:border-ink";

export default async function Destinations() {
  const secret = await requireAdmin();
  const rows = await fetchQuery(api.admin.listDestinations, { secret });
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Destinations</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">The scrolling “Where our travellers go” row on the home page.</p>
      <div className="mt-8 grid gap-4">
        {[...rows, null].map((d) => (
          <div key={d?._id ?? "new"} className="rounded-xl border border-line bg-card p-5">
            {!d && <p className="mb-4 text-sm font-medium">Add a destination</p>}
            <form action={saveDestination} className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_5rem_auto] md:items-end">
              {d && <input type="hidden" name="id" value={d._id} />}
              <ImageField defaultValue={d?.image} />
              <label className="grid gap-1.5 text-sm">
                Name
                <input name="name" required defaultValue={d?.name} className={input} />
              </label>
              <label className="grid gap-1.5 text-sm">
                Country
                <input name="country" required defaultValue={d?.country} className={input} />
              </label>
              <label className="grid gap-1.5 text-sm">
                Order
                <input name="order" type="number" defaultValue={d?.order ?? rows.length} className={input} />
              </label>
              <div className="flex items-center gap-3 pb-1.5">
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" name="published" defaultChecked={d?.published ?? true} /> Live
                </label>
                <button className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">{d ? "Save" : "Add"}</button>
              </div>
            </form>
            {d && (
              <form action={deleteDestination} className="mt-3">
                <input type="hidden" name="id" value={d._id} />
                <button className="text-xs text-red-700 underline underline-offset-4">Delete</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
