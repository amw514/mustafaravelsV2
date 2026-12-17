import { getTranslations } from "next-intl/server";
import { ArrowUpRight } from "lucide-react";
import { getPopularFares } from "@/lib/flight-prices";
import { aviasalesUrl } from "@/lib/flights";
import { formatEur } from "@/lib/format";
import { formatDate } from "@/lib/trip-request";

// Renders nothing until TRAVELPAYOUTS_TOKEN is set (see .env.example).
export async function FaresSection({ locale }: { locale: string }) {
  const fares = await getPopularFares();
  if (!fares.length) return null;
  const t = await getTranslations("fares");
  const marker = process.env.TRAVELPAYOUTS_MARKER ?? "";

  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
      <div className="mb-8 max-w-2xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
        <p className="mt-3 leading-relaxed text-muted">{t("subtitle")}</p>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-2 lg:grid-cols-3">
        {fares.map((f) => (
          <li key={f.destination}>
            <a
              href={aviasalesUrl(
                { origin: f.origin, destination: f.destination, depart: f.departDate, adults: 1, children: 0, infants: 0, cabin: "economy" },
                marker,
                locale,
                process.env.TRAVELPAYOUTS_WL_HOST || undefined,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-center justify-between gap-4 bg-paper p-5 transition-colors hover:bg-card"
            >
              <span>
                <span className="block font-display text-lg font-semibold">
                  <span dir="ltr">{f.origin} → {f.destination}</span> · {f.name}
                </span>
                <span className="text-sm text-muted">
                  {f.transfers === 0 ? t("direct") : t("stops", { count: f.transfers })} · {t("on", { date: formatDate(f.departDate, locale) })}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <span className="tabular text-lg font-semibold">{formatEur(f.price, locale)}</span>
                <ArrowUpRight size={16} className="text-muted transition group-hover:text-ink rtl:-scale-x-100" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
