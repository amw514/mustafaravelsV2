import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { getGooglePlace, googleMapsUrl, googleWriteReviewUrl } from "@/lib/google-reviews";
import { formatDate } from "@/lib/trip-request";

export type Review = {
  _id: string;
  name: string;
  text: string;
  language: string;
  rating: number;
  trip?: string;
  date?: string;
  reply?: string;
  translatedFrom?: string;
  order?: number;
  source: "google" | "whatsapp" | "website" | "other";
  featured: boolean;
};

type GoogleSettings = { placeId: string; mapsUrl?: string; rating: number; reviewCount: number };

type Card = {
  key: string;
  author: string;
  authorUrl?: string;
  photo?: string;
  rating: number;
  text: string;
  language?: string;
  when?: string;
  reply?: string;
  translated?: boolean;
};

/**
 * Google reviews band: rating summary, links to the Google listing, and the
 * reviews themselves — live from the Places API when GOOGLE_MAPS_API_KEY is
 * set, otherwise the ones the team pasted in Admin → Reviews (source Google).
 */
export async function GoogleReviews({
  locale,
  google,
  pasted,
}: {
  locale: string;
  google: GoogleSettings;
  pasted: Review[];
}) {
  const t = await getTranslations("reviews");
  const live = await getGooglePlace(google.placeId, locale);
  const rating = live?.rating ?? google.rating;
  const count = live?.count ?? google.reviewCount;

  const cards: Card[] = live?.reviews.length
    ? live.reviews.map((r) => ({
        key: r.id, author: r.author, authorUrl: r.authorUrl, photo: r.authorPhoto,
        rating: r.rating, text: r.text, language: r.language, when: r.when,
      }))
    : [...pasted]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((r) => ({
          key: r._id, author: r.name, rating: r.rating, text: r.text, language: r.language,
          when: r.date ? formatDate(r.date, locale) : undefined,
          reply: r.reply, translated: Boolean(r.translatedFrom),
        }));
  const listingUrl = google.mapsUrl || googleMapsUrl(google.placeId);

  return (
    <section id="reviews" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-muted">
              <GoogleG size={18} /> {t("googleTitle")}
            </p>
            <div className="mt-3 flex items-center gap-4">
              <p className="tabular font-display text-6xl font-semibold tracking-tight">{rating.toFixed(1)}</p>
              <div>
                <Stars value={rating} size={22} />
                <p className="mt-1 text-sm text-muted">{t("onGoogle", { count })}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={listingUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper transition hover:bg-accent">
              {t("read")} <ArrowUpRight size={15} className="rtl:-scale-x-100" />
            </a>
            <a href={googleWriteReviewUrl(google.placeId)} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-line px-4 py-2.5 text-sm font-medium transition hover:border-ink">
              {t("write")}
            </a>
          </div>
        </div>
      </div>

      {cards.length > 0 ? (
        <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-24 [scrollbar-width:thin] sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {cards.map((c) => (
            <li key={c.key} className="w-[min(85vw,22rem)] shrink-0 snap-start">
              <figure className="flex h-full flex-col rounded-xl bg-card p-6 shadow-soft">
                <figcaption className="flex items-center gap-3">
                  {c.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Google-hosted avatar (required attribution)
                    <img src={c.photo} alt="" width={40} height={40} referrerPolicy="no-referrer" className="size-10 rounded-full" />
                  ) : (
                    <span className="grid size-10 place-items-center rounded-full bg-accent font-medium text-paper">
                      {c.author.trim()[0]?.toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    {c.authorUrl ? (
                      <a href={c.authorUrl} target="_blank" rel="noopener noreferrer" className="block truncate font-medium hover:underline">{c.author}</a>
                    ) : (
                      <span className="block truncate font-medium">{c.author}</span>
                    )}
                    {c.when && <span className="block text-xs text-muted">{c.when}</span>}
                  </span>
                  <GoogleG size={18} />
                </figcaption>
                <Stars value={c.rating} className="mt-4" />
                <blockquote lang={c.language} dir="auto" className="mt-3 flex-1 whitespace-pre-line text-[15px] leading-relaxed">
                  {c.text}
                </blockquote>
                {c.translated && <p className="mt-3 text-xs text-muted">{t("translated")}</p>}
                {c.reply && (
                  <div className="mt-4 border-s-2 border-line ps-3 text-sm">
                    <p className="text-xs font-medium text-muted">{t("ownerReply")}</p>
                    <p className="mt-0.5">{c.reply}</p>
                  </div>
                )}
                <p className="mt-4 text-xs text-muted">{t("postedOn")}</p>
              </figure>
            </li>
          ))}
          <li className="w-56 shrink-0 snap-start">
            <a href={listingUrl} target="_blank" rel="noopener noreferrer"
              className="grid h-full min-h-48 place-items-center rounded-xl border border-dashed border-line p-6 text-center text-sm font-medium transition hover:border-ink">
              <span className="flex flex-col items-center gap-3">
                <GoogleG size={28} />
                {t("read")}
              </span>
            </a>
          </li>
        </ul>
      ) : (
        <div className="pb-24" />
      )}
    </section>
  );
}

/** Reviews customers sent directly (WhatsApp, in person). Hidden when empty. */
export async function Testimonials({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  const t = await getTranslations("reviews");
  const sorted = [...reviews].sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
      <h2 className="font-display mb-10 text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
        {sorted.map((r) => (
          <figure key={r._id} className={`rounded-xl p-6 ${r.featured ? "bg-accent text-paper" : "bg-card shadow-soft"}`}>
            <Stars value={r.rating} />
            <blockquote lang={r.language} dir="auto" className={`mt-3 leading-relaxed ${r.featured ? "font-display text-xl font-medium" : ""}`}>
              “{r.text}”
            </blockquote>
            <figcaption className={`mt-5 text-sm ${r.featured ? "text-paper/75" : "text-muted"}`}>
              <span className={`font-medium ${r.featured ? "text-paper" : "text-ink"}`}>{r.name}</span>
              {r.trip && <> · {r.trip}</>}
              <span className="block text-xs opacity-80">{t(`via.${r.source}`)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Stars({ value, size = 16, className = "" }: { value: number; size?: number; className?: string }) {
  return (
    <span className={`flex gap-0.5 text-gold ${className}`} role="img" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        const id = `star-${i}-${Math.round(fill * 100)}`;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 20 20" aria-hidden>
            <defs>
              <linearGradient id={id}>
                <stop offset={`${fill * 100}%`} stopColor="currentColor" />
                <stop offset={`${fill * 100}%`} stopColor="currentColor" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path fill={`url(#${id})`} d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
          </svg>
        );
      })}
    </span>
  );
}

function GoogleG({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="Google" role="img">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
