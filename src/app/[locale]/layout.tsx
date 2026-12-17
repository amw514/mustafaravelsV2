import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { isRtl, routing } from "@/i18n/routing";
import { api, convexConfigured, fetchQuery, getPublishedPackages, getSiteData } from "@/lib/convex-server";
import { packageText } from "@/lib/format";
import { siteUrl } from "@/lib/quote";
import { legalName } from "@/lib/site";
import { Header, type NavData } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { modeScript } from "@/lib/themes";
import "../globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-naskh", preload: false });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", preload: false });

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

// Only the 5 known languages exist; anything else (e.g. /favicon.ico) is a
// plain 404 instead of rendering the page with a bogus locale.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl()),
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), images: ["/images/kaaba.jpg"], locale },
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, l === routing.defaultLocale ? "/" : `/${l}`]),
      ),
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  const [{ settings, offers, google }, packages, posts] = await Promise.all([
    getSiteData(),
    getPublishedPackages(),
    convexConfigured ? fetchQuery(api.posts.listPublished, { limit: 4 }).catch(() => []) : Promise.resolve([]),
  ]);
  const pick = <T,>(text: Record<string, T>) => text[locale] ?? text.en;
  const nav: NavData = {
    phone: settings.phones[0],
    whatsapp: settings.whatsapp,
    hours: settings.hours,
    address: settings.offices[0]?.address.split(",").slice(0, 2).join(",").replace(", Sants-Montjuïc", ""),
    rating: google.rating,
    packages: packages.map((p) => ({ slug: p.slug, title: packageText(p, locale).title, category: p.category, priceEur: p.priceEur, image: p.image })),
    offers: offers.map((o) => ({ id: o._id, title: pick(o.text).title, image: o.image })),
    posts: posts.map((p) => ({ slug: p.slug, title: pick(p.text).title, date: p.date })),
  };
  // Only the namespaces client components use; the rest stays on the server.
  const all = await getMessages();
  const clientMessages = Object.fromEntries(
    ["nav", "hero", "search", "request", "msg", "rooms", "whatsapp", "packages"].map((k) => [k, all[k]]),
  );

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      className={`${geist.variable} ${bricolage.variable} ${naskh.variable} ${nastaliq.variable}`}
    >
      <head>
        {/* Apply light/dark mode before first paint (no colour flash). */}
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body className="grain min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          {t("skip")}
        </a>
        <script
          type="application/ld+json"
          // Structured data so search engines show the right address, phone and hours.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TravelAgency",
              name: legalName,
              url: siteUrl(),
              logo: `${siteUrl()}/icon.svg`,
              telephone: settings.phones[0],
              email: settings.email,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Rambla de Badal, 141",
                addressLocality: "Barcelona",
                postalCode: "08028",
                addressRegion: "Catalonia",
                addressCountry: "ES",
              },
              geo: { "@type": "GeoCoordinates", latitude: 41.3736783, longitude: 2.1308341 },
              openingHoursSpecification: [
                { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "10:30", closes: "14:00" },
                { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "16:00", closes: "20:30" },
                { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "10:30", closes: "13:00" },
                { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "15:00", closes: "20:30" },
                { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:30", closes: "14:00" },
                { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "16:00", closes: "18:30" },
              ],
              sameAs: [settings.instagram, settings.facebook].filter(Boolean),
            }).replace(/</g, "\\u003c"),
          }}
        />
        <NextIntlClientProvider messages={clientMessages}>
          <Header data={nav} />
          <main id="main">{children}</main>
          <Footer settings={settings} />
          <WhatsAppFab number={settings.whatsapp} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
