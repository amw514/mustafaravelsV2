import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { getPublishedPackages, getSiteData } from "@/lib/convex-server";
import { formatEur, packageText } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/site";
import { formatDate, roomTypes, services, type RoomType, type Service } from "@/lib/trip-request";
import { PackageCard } from "@/components/package-card";
import { PackageTabs } from "@/components/package-tabs";
import { TripRequestForm } from "@/components/trip-request-form";
import { SearchPanel } from "@/components/search-panel";
import { popularRoutes } from "@/lib/flights";
import { HeroSlides } from "@/components/hero-slides";
import { AboutSection } from "@/components/about-section";
import { PostCard } from "@/components/post-card";
import { GoogleReviews, Testimonials } from "@/components/reviews-section";
import { OfficeMap } from "@/components/office-map";
import { Link } from "@/i18n/navigation";
import { api, convexConfigured, fetchQuery } from "@/lib/convex-server";

// The catalogue lives in Convex, so render per request.
export const dynamic = "force-dynamic";


type Search = Promise<{ service?: string; travelMonth?: string; adults?: string; package?: string; room?: string; to?: string; flightTo?: string }>;

export default async function Home({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Search }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const q = await searchParams;
  const t = await getTranslations();
  const [packages, { settings, offers, destinations, form, about, google, reviews }, posts] = await Promise.all([
    getPublishedPackages(),
    getSiteData(),
    convexConfigured ? fetchQuery(api.posts.listPublished, { limit: 3 }).catch(() => []) : Promise.resolve([]),
  ]);

  // Show the WhatsApp number as written in the phone list when it is there.
  const waDigits = settings.whatsapp.replace(/\D/g, "");
  const waPhone = settings.phones.find((p) => p.replace(/\D/g, "") === waDigits) ?? `+${waDigits}`;
  const initial = {
    service: services.includes(q.service as Service) ? (q.service as Service) : undefined,
    travelMonth: /^\d{4}-\d{2}$/.test(q.travelMonth ?? "") ? q.travelMonth : undefined,
    adults: q.adults ? Math.min(Math.max(1, Number(q.adults) || 2), 20) : undefined,
    packageSlug: q.package,
    room: roomTypes.includes(q.room as RoomType) ? (q.room as RoomType) : undefined,
    to: q.to?.slice(0, 80),
  };

  const route = popularRoutes.find((r) => r.destination === q.flightTo);
  const flightTo = route ? { code: route.destination, name: route.name, country: "", type: "city" as const } : undefined;

  const serviceList = [
    { title: t("services.flights"), text: t("services.flightsText") },
    { title: t("services.hotels"), text: t("services.hotelsText") },
    { title: t("services.bus"), text: t("services.busText") },
    { title: t("services.tours"), text: t("services.toursText") },
  ];

  return (
    <>
      {/* Hero + search */}
      <section className="relative">
        <div className="relative isolate flex min-h-[640px] items-center overflow-hidden sm:min-h-[min(88svh,820px)]">
          <HeroSlides
            slides={[
              { src: "/images/hero/makkah.jpg", place: "Masjid al-Haram, Makkah", position: "center 78%" },
              { src: "/images/hero/madinah.jpg", place: "Masjid an-Nabawi, Madinah", position: "center 40%" },
              { src: "/images/hero/najaf.jpg", place: "Imam Ali Shrine, Najaf", position: "center 45%" },
              { src: "/images/hero/istanbul.jpg", place: "Galata, Istanbul", position: "center 45%" },
              { src: "/images/hero/dubai.jpg", place: "Downtown Dubai", position: "center 40%" },
              { src: "/images/hero/islamabad.jpg", place: "Faisal Mosque, Islamabad", position: "center 55%" },
            ]}
          />
          <div className="mx-auto w-full max-w-7xl px-5 pb-40 pt-16 sm:px-8 sm:pb-48">
            <a
              href="#reviews"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <span className="text-gold">★★★★★</span> {t("hero.rated", { rating: google.rating.toFixed(1) })}
            </a>
            <p className="mt-7 text-sm font-medium tracking-wide text-white/75">{t("hero.kicker")}</p>
            <h1 className="font-display mt-3 max-w-4xl text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.035em] text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.35)] sm:text-7xl lg:text-[6rem]">
              {t("hero.line1")}
              <span className="block bg-gradient-to-r from-[#f3d48a] via-gold to-[#e9c06a] bg-clip-text pb-2 text-transparent">
                {t("hero.line2")}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">{t("hero.lead")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#quote" className="rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-[#1b1a17] shadow-soft transition hover:brightness-105 active:scale-[0.98]">
                {t("nav.quote")}
              </a>
              <a
                href={whatsappLink(settings.whatsapp, t("whatsapp.general"))}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-[15px] font-medium text-white backdrop-blur-md transition hover:bg-white/20"
              >
                {t("hero.message")}
              </a>
            </div>
          </div>
        </div>
        <div className="relative z-20 mx-auto -mt-32 max-w-6xl px-5 sm:-mt-36 sm:px-8">
          <SearchPanel
            key={q.flightTo ?? "search"}
            initialTo={flightTo}
            marker={process.env.TRAVELPAYOUTS_MARKER ?? ""}
            whiteLabelHost={process.env.TRAVELPAYOUTS_WL_HOST || undefined}
            whatsapp={settings.whatsapp}
            services={form.services}
          />
        </div>
        <p className="mx-auto mt-6 max-w-4xl px-5 text-center text-sm text-muted">{t("hero.facts")}</p>
      </section>

      {/* Packages */}
      <section id="packages" className="mx-auto max-w-7xl scroll-mt-20 px-5 pb-24 pt-24 sm:px-8">
        <SectionHead title={t("packages.title")} subtitle={t("packages.subtitle")} />
        <PackageTabs
          empty={t("packages.empty")}
          tabs={[
            { value: "all", label: t("packages.all") },
            { value: "umrah", label: t("packages.umrah") },
            { value: "hajj", label: t("packages.hajj") },
            { value: "ziarat", label: t("packages.ziarat") },
            { value: "tour", label: t("packages.tour") },
          ]}
          items={packages.map((p) => ({
            key: p._id,
            category: p.category,
            node: <PackageCard pkg={p} locale={locale} />,
          }))}
        />
      </section>

      {/* Offers */}
      {offers.length > 0 && (
        <section id="offers" className="scroll-mt-20 bg-sand/60">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <SectionHead title={t("offers.title")} />
            <div className="grid gap-6 lg:grid-cols-2">
              {offers.map((o) => {
                const text = o.text[locale] ?? o.text.en;
                return (
                  <article key={o._id} className="grid overflow-hidden rounded-xl bg-card sm:grid-cols-[0.9fr_1fr]">
                    <div className="relative aspect-[16/10] sm:aspect-auto">
                      <Image src={o.image} alt={text.title} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
                    </div>
                    <div className="flex flex-col p-6">
                      <h3 className="font-display text-xl font-semibold tracking-tight">{text.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{text.summary}</p>
                      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                        <div className="text-sm">
                          {o.priceEur !== undefined && (
                            <p className="tabular text-lg font-semibold">
                              <span className="me-1 text-xs font-normal text-muted">{t("packages.from")}</span>
                              {formatEur(o.priceEur, locale)}
                            </p>
                          )}
                          {o.validUntil && <p className="text-xs text-muted">{t("offers.until", { date: formatDate(o.validUntil, locale) })}</p>}
                        </div>
                        <a
                          href={whatsappLink(settings.whatsapp, t("whatsapp.offer", { name: text.title }))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-medium underline decoration-line underline-offset-4 transition hover:decoration-ink"
                        >
                          {t("offers.ask")} <ArrowUpRight size={15} className="rtl:-scale-x-100" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <AboutSection about={about} locale={locale} offices={settings.offices.length} whatsapp={settings.whatsapp} />

      {/* Services */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-sand lg:aspect-[4/5]">
          <Image src="/images/flight.jpg" alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
        </div>
        <div>
          <SectionHead title={t("services.title")} />
          <dl className="divide-y divide-line border-y border-line">
            {serviceList.map((s) => (
              <div key={s.title} className="grid gap-1 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8">
                <dt className="font-display text-lg font-semibold">{s.title}</dt>
                <dd className="leading-relaxed text-muted">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Destinations */}
      {destinations.length > 0 && (
        <section id="destinations" className="scroll-mt-20 pb-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionHead title={t("destinations.title")} />
          </div>
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            {destinations.map((d) => (
              <li key={d._id} className="relative aspect-[3/4] w-60 shrink-0 snap-start overflow-hidden rounded-xl bg-sand sm:w-72">
                <Image src={d.image} alt={`${d.name}, ${d.country}`} fill sizes="288px" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-16 text-white" dir="ltr">
                  <p className="font-display text-xl font-semibold leading-tight">{d.name}</p>
                  <p className="text-sm text-white/75">{d.country}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <GoogleReviews locale={locale} google={google} pasted={reviews.filter((r) => r.source === "google")} />
      <Testimonials reviews={reviews.filter((r) => r.source !== "google")} />

      {/* Blog */}
      {posts.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t("blog.latest")}</h2>
              <Link href="/blog" className="shrink-0 text-sm font-medium underline decoration-line underline-offset-4 hover:decoration-ink">
                {t("blog.all")}
              </Link>
            </div>
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => <PostCard key={p._id} post={p} locale={locale} />)}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[0.6fr_1fr]">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t("faq.title")}</h2>
          <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {(["1", "2", "3", "4"] as const).map((n) => (
              <div key={n}>
                <dt className="font-medium">{t(`faq.q${n}`)}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{t(`faq.a${n}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Quote form */}
      <section id="quote" className="scroll-mt-16 bg-sand/60">
        {/* Phones: title, form, then the guide. Desktop: title and guide on the left, form on the right. */}
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 py-24 sm:px-8 lg:grid-cols-[0.7fr_1fr] lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-1 lg:row-start-1">
            <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t("request.title")}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">{t("request.subtitle")}</p>
          </div>

          <div className="order-last lg:order-none lg:col-start-1 lg:row-start-2">
            <h3 className="text-sm font-medium text-muted">{t("request.stepsTitle")}</h3>
            <ol className="mt-5 grid max-w-md gap-6">
              {(["s1", "s2", "s3"] as const).map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-sm font-semibold text-gold tabular">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{t(`request.steps.${s}.title`)}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{t(`request.steps.${s}.text`)}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-12 max-w-md rounded-2xl border border-line bg-card/70 p-6">
              <p className="font-display text-lg font-semibold">{t("request.talk")}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{t("request.talkText")}</p>
              <div className="mt-5 grid gap-2.5 text-sm" dir="ltr">
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 font-medium hover:text-whatsapp">
                  <WhatsAppIcon className="size-4 text-whatsapp" /> {t("request.whatsappLabel")} · <span className="tabular">{waPhone}</span>
                </a>
                {settings.phones.filter((p) => p !== waPhone).map((p) => (
                  <a key={p} href={telLink(p)} className="inline-flex items-center gap-2.5 text-muted hover:text-ink">
                    <Phone size={15} /> <span className="tabular">{p}</span>
                  </a>
                ))}
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2.5 break-all text-muted hover:text-ink">
                  <Mail size={15} /> {settings.email}
                </a>
              </div>
              {settings.hours && (
                <p className="mt-4 flex gap-2.5 border-t border-line pt-4 text-xs leading-relaxed whitespace-pre-line text-muted" dir="ltr">
                  <Clock size={14} className="mt-0.5 shrink-0" /> {settings.hours}
                </p>
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-paper p-5 shadow-soft sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <TripRequestForm
              key={JSON.stringify(initial)}
              initial={initial}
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
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8">
        <SectionHead title={t("contact.title")} />
        <div className="grid gap-10 md:grid-cols-3">
          {settings.offices.map((o) => (
            <div key={o.address}>
              <p className="font-display text-lg font-semibold">{o.name}</p>
              <p className="mt-1 leading-relaxed text-muted" dir="ltr">{o.address}</p>
              <a
                href={/badal/i.test(o.address) && google.mapsUrl ? google.mapsUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                <MapPin size={15} /> {t("contact.directions")}
              </a>
            </div>
          ))}
          <div>
            <p className="font-display text-lg font-semibold">{t("contact.phones")}</p>
            <div className="mt-1 grid gap-1" dir="ltr">
              {settings.phones.map((p) => (
                <a key={p} href={telLink(p)} className="tabular text-muted hover:text-ink">{p}</a>
              ))}
              <a href={`mailto:${settings.email}`} className="mt-2 break-all text-muted hover:text-ink">{settings.email}</a>
            </div>
            {settings.hours && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted" dir="ltr">{settings.hours}</p>}
          </div>
        </div>
        <div className="mt-12">
          <OfficeMap
            query="Mustafa Travels & Tours S.L., Rambla de Badal 141, 08028 Barcelona"
            address={settings.offices[0]?.address ?? "Rambla de Badal, 141, Barcelona"}
            mapsUrl={google.mapsUrl ?? `https://www.google.com/maps/place/?q=place_id:${google.placeId}`}
            labels={{ show: t("contact.showMap"), open: t("contact.openMaps"), note: t("contact.mapNote") }}
          />
        </div>
      </section>
    </>
  );
}

function SectionHead({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 leading-relaxed text-muted">{subtitle}</p>}
    </div>
  );
}
