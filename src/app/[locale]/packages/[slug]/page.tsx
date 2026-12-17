import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { languageAlternates } from "@/lib/seo";
import { getPackageBySlug, getPublishedPackages, getSiteData } from "@/lib/convex-server";
import { formatEur, packageText } from "@/lib/format";
import { formatDate, type Service } from "@/lib/trip-request";
import { TripRequestForm } from "@/components/trip-request-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return {};
  const text = packageText(pkg, locale);
  return {
    title: `${text.title} — Mustafa Travels`,
    description: text.summary,
    alternates: languageAlternates(`/packages/${slug}`),
    openGraph: { title: text.title, description: text.summary, images: [pkg.image] },
  };
}

export default async function PackagePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [pkg, packages, { settings, form }] = await Promise.all([getPackageBySlug(slug), getPublishedPackages(), getSiteData()]);
  if (!pkg) notFound();

  const t = await getTranslations();
  const text = packageText(pkg, locale);
  const service: Service = pkg.category === "tour" ? "holiday" : pkg.category;
  const today = new Date().toISOString().slice(0, 10);
  const departures = (pkg.departures ?? []).filter((d) => d >= today).sort();
  const options = [...(pkg.priceOptions ?? [])].sort((a, b) => a.priceEur - b.priceEur);

  return (
    <article className="mx-auto max-w-7xl px-5 pb-24 pt-4 sm:px-8">
      <Link href="/#packages" className="inline-flex items-center gap-1.5 rounded-md py-2 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} className="rtl:-scale-x-100" /> {t("packages.back")}
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand lg:aspect-auto lg:min-h-[520px]">
          <Image src={pkg.image} alt={text.title} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
        </div>

        <div className="flex flex-col">
          <p className="text-sm text-muted">
            {t(`packages.${pkg.category}`)} · {t("packages.nights", { count: pkg.nights })}
            {pkg.departureCity && <> · {t("packages.departsFrom", { city: pkg.departureCity })}</>}
          </p>
          <div lang={text.lang} dir={text.dir}>
            <h1 className="font-display mt-2 text-4xl font-semibold leading-[1.05] tracking-[-0.02em] sm:text-5xl">{text.title}</h1>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted">{text.summary}</p>
          </div>

          <div className="mt-8 rounded-xl bg-card p-5 shadow-soft">
            <p className="text-sm font-medium">{t("packages.prices")}</p>
            {options.length ? (
              <>
                <table className="mt-3 w-full text-[15px]">
                  <tbody className="divide-y divide-line">
                    {options.map((o) => (
                      <tr key={o.room}>
                        <td className="py-2.5 text-muted">{t(`rooms.${o.room}`)}</td>
                        <td className="tabular py-2.5 text-end font-semibold">{formatEur(o.priceEur, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-muted">{t("packages.roomNote")}</p>
              </>
            ) : (
              <p className="tabular mt-1 text-3xl font-semibold tracking-tight">
                <span className="me-1.5 text-sm font-normal text-muted">{t("packages.from")}</span>
                {formatEur(pkg.priceEur, locale)}
              </p>
            )}
            <a href="#request" className="mt-5 flex items-center justify-center rounded-lg bg-ink px-5 py-3 font-medium text-paper transition hover:bg-accent active:scale-[0.98]">
              {t("packages.request")}
            </a>
          </div>

          {departures.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium">{t("packages.departures")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {departures.map((d) => (
                  <li key={d} className="tabular rounded-md bg-sand px-2.5 py-1 text-sm">{formatDate(d, locale)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <section className="mt-16 grid gap-10 border-t border-line pt-12 lg:grid-cols-[0.6fr_1fr]">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{t("packages.included")}</h2>
        <ul lang={text.lang} dir={text.dir} className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {text.features.map((f) => (
            <li key={f} className="flex gap-3">
              <Check size={18} className="mt-0.5 shrink-0 text-accent" />
              <span className="leading-relaxed">{f}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="request" className="mt-16 scroll-mt-20 grid gap-10 border-t border-line pt-12 lg:grid-cols-[0.6fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">{t("request.title")}</h2>
          <p className="mt-3 max-w-sm leading-relaxed text-muted">{t("request.subtitle")}</p>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-soft sm:p-8">
          <TripRequestForm
            initial={{ service, packageSlug: pkg.slug, room: options[0]?.room }}
            config={form}
            whatsapp={settings.whatsapp}
            email={settings.email}
            packages={packages.map((p) => ({
              slug: p.slug,
              title: packageText(p, locale).title,
              category: p.category,
              rooms: (p.priceOptions ?? []).map((o) => o.room),
            }))}
          />
        </div>
      </section>
    </article>
  );
}
