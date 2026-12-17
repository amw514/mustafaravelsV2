import { api, fetchQuery } from "@/lib/convex-server";
import { localeNames, locales } from "@/i18n/routing";
import { googleMapsUrl } from "@/lib/google-reviews";
import { defaultGoogle } from "../../../../../convex/seedData";
import { deleteReview, requireAdmin, saveGoogle, saveReview } from "../../actions";

const input = "w-full rounded-lg border border-line bg-paper px-3 py-2 outline-none focus:border-ink";
const sources = [
  ["google", "Google (copied with the customer's OK)"],
  ["whatsapp", "WhatsApp"],
  ["website", "Website / in person"],
  ["other", "Other"],
] as const;

export default async function ReviewsAdmin() {
  const secret = await requireAdmin();
  const [rows, settings] = await Promise.all([
    fetchQuery(api.admin.listReviews, { secret }),
    fetchQuery(api.admin.getSettings, { secret }),
  ]);
  const google = settings?.google ?? defaultGoogle;
  const live = Boolean(process.env.GOOGLE_MAPS_API_KEY);

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Reviews</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        The reviews section on the home page shows your Google rating, the latest Google reviews (when the Google key is set) and the reviews you publish below.
      </p>

      <section className="mt-8 rounded-xl border border-line bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">Google Business Profile</p>
          <span className={`rounded-md px-2 py-0.5 text-xs ${live ? "bg-accent-soft text-accent" : "bg-amber-100 text-amber-900"}`}>
            {live ? "Live: rating and latest reviews load from Google" : "Not connected: showing the numbers below (add GOOGLE_MAPS_API_KEY to go live)"}
          </span>
        </div>
        <form action={saveGoogle} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_6rem_6rem_auto] sm:items-end">
          <label className="grid gap-1.5 text-sm">
            Place ID
            <input name="placeId" required defaultValue={google.placeId} className={`${input} font-mono text-xs`} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Google Maps link
            <input name="mapsUrl" defaultValue={google.mapsUrl} placeholder="https://maps.app.goo.gl/…" className={input} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Rating
            <input name="rating" type="number" step="0.1" min={1} max={5} defaultValue={google.rating} className={`${input} tabular`} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Reviews
            <input name="reviewCount" type="number" min={0} defaultValue={google.reviewCount} className={`${input} tabular`} />
          </label>
          <button className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper">Save</button>
        </form>
        <a href={google.mapsUrl || googleMapsUrl(google.placeId)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-muted underline underline-offset-4">
          Open the listing on Google Maps
        </a>
      </section>

      <section className="mt-6 rounded-xl border border-accent/30 bg-accent-soft/50 p-5">
        <p className="text-sm font-medium">Paste a Google review</p>
        <p className="mt-1 text-xs text-muted">
          Open your Google Business Profile → Reviews, copy the reviewer&apos;s name and text, and add it here. It appears in the
          Google reviews row on the home page (until the Google key is set, after which Google&apos;s live reviews show instead).
        </p>
        <form action={saveReview} className="mt-4 grid gap-3 md:grid-cols-6">
          <input type="hidden" name="source" value="google" />
          <input type="hidden" name="published" value="on" />
          <input type="hidden" name="order" value={rows.length} />
          <label className="grid gap-1.5 text-sm md:col-span-2">
            Reviewer name
            <input name="name" required className={input} />
          </label>
          <label className="grid gap-1.5 text-sm">
            Stars
            <select name="rating" defaultValue={5} className={input}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm">
            Month posted
            <input name="date" type="month" className={input} />
          </label>
          <label className="grid gap-1.5 text-sm md:col-span-2">
            Language
            <select name="language" defaultValue="en" className={input}>
              {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm md:col-span-6">
            Review text
            <textarea name="text" required rows={3} dir="auto" className={input} />
          </label>
          <div className="md:col-span-6">
            <button className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-paper">Add Google review</button>
          </div>
        </form>
      </section>

      <div className="mt-8 grid gap-4">
        {[...rows, null].map((r) => (
          <div key={r?._id ?? "new"} className={`rounded-xl border bg-card p-5 ${r && !r.published ? "border-dashed border-line opacity-80" : "border-line"}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{r ? r.name : "Add a review"}</p>
              {r && (
                <span className={`rounded-md px-2 py-0.5 text-xs ${r.published ? "bg-accent-soft text-accent" : "bg-sand text-muted"}`}>
                  {r.published ? (r.featured ? "Live · featured" : "Live") : "Hidden"}
                </span>
              )}
            </div>
            <form action={saveReview} className="grid gap-3 md:grid-cols-6">
              {r && <input type="hidden" name="id" value={r._id} />}
              <label className="grid gap-1.5 text-sm md:col-span-2">
                Name
                <input name="name" required defaultValue={r?.name} className={input} />
              </label>
              <label className="grid gap-1.5 text-sm md:col-span-2">
                Trip <span className="text-xs text-muted">optional</span>
                <input name="trip" defaultValue={r?.trip} placeholder="Umrah, March 2024" className={input} />
              </label>
              <label className="grid gap-1.5 text-sm">
                Stars
                <select name="rating" defaultValue={r?.rating ?? 5} className={input}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm">
                Language
                <select name="language" defaultValue={r?.language ?? "en"} className={input}>
                  {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm md:col-span-6">
                Review
                <textarea name="text" required rows={3} defaultValue={r?.text} dir="auto" className={input} />
              </label>
              <label className="grid gap-1.5 text-sm md:col-span-5">
                Your reply <span className="text-xs text-muted">optional, shown as “Response from the owner”</span>
                <input name="reply" defaultValue={r?.reply} dir="auto" className={input} />
              </label>
              <label className="flex items-end gap-1.5 pb-2.5 text-sm">
                <input type="checkbox" name="translated" defaultChecked={Boolean(r?.translatedFrom)} /> Translated by Google
              </label>
              <label className="grid gap-1.5 text-sm md:col-span-2">
                Source
                <select name="source" defaultValue={r?.source ?? "whatsapp"} className={input}>
                  {sources.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm">
                Month
                <input name="date" type="month" defaultValue={r?.date} className={input} />
              </label>
              <label className="grid gap-1.5 text-sm">
                Order
                <input name="order" type="number" defaultValue={r?.order ?? rows.length} className={`${input} tabular`} />
              </label>
              <div className="flex flex-wrap items-end gap-4 pb-2 text-sm md:col-span-2">
                <label className="flex items-center gap-1.5"><input type="checkbox" name="published" defaultChecked={r?.published ?? true} /> Published</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" name="featured" defaultChecked={r?.featured ?? false} /> Featured</label>
                <button className="ms-auto rounded-lg bg-ink px-4 py-2 font-medium text-paper">{r ? "Save" : "Add review"}</button>
              </div>
            </form>
            {r && (
              <form action={deleteReview} className="mt-2">
                <input type="hidden" name="id" value={r._id} />
                <button className="text-xs text-red-700 underline underline-offset-4">Delete</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
