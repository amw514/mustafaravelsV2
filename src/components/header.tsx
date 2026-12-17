"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ChevronDown, Clock, FileText, MapPin, Menu, Phone, Plane, Star, UserRound, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatEur } from "@/lib/format";
import { popularRoutes } from "@/lib/flights";
import { telLink, whatsappLink } from "@/lib/site";
import { formatDate } from "@/lib/trip-request";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { WhatsAppIcon } from "./icons";

export type NavData = {
  phone?: string;
  whatsapp: string;
  hours?: string;
  address?: string;
  rating: number;
  packages: { slug: string; title: string; category: string; priceEur: number; image: string }[];
  offers: { id: string; title: string; image: string }[];
  posts: { slug: string; title: string; date: string }[];
};

type MenuKey = "flights" | "packages" | "offers" | "about" | "blog" | "contact";
const order: MenuKey[] = ["flights", "packages", "offers", "about", "blog", "contact"];

export function Header({ data }: { data: NavData }) {
  const t = useTranslations("nav");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverOpenedAt = useRef(0);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    // Click anywhere outside the nav/panel closes an open menu.
    const onDown = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const openMenu = (k: MenuKey, hoverTime?: number) => {
    clearTimeout(closeTimer.current);
    if (hoverTime !== undefined && menu !== k) hoverOpenedAt.current = hoverTime;
    setMenu(k);
  };
  // Mouse users hover (opens) and then often click: that click must not
  // close the menu again. Touch/keyboard users click to open and close.
  const onTriggerClick = (k: MenuKey, clickTime: number) => {
    if (menu === k && clickTime - hoverOpenedAt.current < 800) return;
    setMenu((m) => (m === k ? null : k));
  };
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  };

  const todayHours = data.hours?.split("\n")[0];

  return (
    <>
      {/* Info strip */}
      <div className="bg-accent text-[13px] text-paper/90 print:hidden">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8" dir="ltr">
          <div className="flex items-center gap-4">
            {data.phone && (
              <a href={telLink(data.phone)} className="tabular flex items-center gap-1.5 transition hover:text-paper">
                <Phone size={13} /> {data.phone}
              </a>
            )}
            <a href={whatsappLink(data.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 transition hover:text-paper">
              <WhatsAppIcon className="size-3.5" /> WhatsApp
            </a>
          </div>
          <div className="hidden items-center gap-5 md:flex">
            {todayHours && <span className="flex items-center gap-1.5"><Clock size={13} className="text-gold" /> {todayHours}</span>}
            {data.address && <span className="flex items-center gap-1.5"><MapPin size={13} className="text-gold" /> {data.address}</span>}
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b bg-paper/95 backdrop-blur-md transition-shadow duration-300 print:hidden ${
          scrolled || mobileOpen || menu ? "border-line shadow-[0_6px_24px_-12px_rgb(0_0_0/0.25)]" : "border-line/60"
        }`}
      >
        <div ref={navRef} className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" onClick={() => setMobileOpen(false)} className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-line bg-card/80 p-1 lg:flex" onMouseLeave={closeSoon}>
            {order.map((k) => (
              <div key={k} onMouseEnter={(e) => openMenu(k, e.timeStamp)}>
                <button
                  type="button"
                  aria-expanded={menu === k}
                  aria-haspopup="true"
                  onClick={(e) => onTriggerClick(k, e.timeStamp)}
                  className={`flex items-center gap-1 rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
                    menu === k ? "bg-sand text-ink" : "text-ink/80 hover:bg-sand hover:text-ink"
                  }`}
                >
                  {t(k)}
                  <ChevronDown size={14} className={`text-muted transition-transform ${menu === k ? "rotate-180" : ""}`} />
                </button>
              </div>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <ThemeToggle label={t("mode")} />
            <div className="rounded-full border border-line bg-card/80 px-3.5 py-2">
              <LanguageSwitcher />
            </div>
            <Link
              href="/#quote"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[15px] font-medium text-paper shadow-soft transition hover:opacity-90 active:scale-[0.98]"
            >
              {t("quote")}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </Link>
          </div>

          <div className="-me-2 flex items-center gap-2 lg:hidden">
          <ThemeToggle label={t("mode")} />
          <button
            type="button"
            className="rounded-full border border-line bg-card p-2.5"
            aria-label={t("menu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          </div>

          {/* Desktop dropdown panel */}
          {menu && (
            <div
              className="absolute inset-x-5 top-full hidden pt-2 sm:inset-x-8 lg:block"
              onMouseEnter={() => clearTimeout(closeTimer.current)}
              onMouseLeave={closeSoon}
            >
              <div className="mx-auto max-w-4xl rounded-2xl border border-line bg-card p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.3)]" onClick={() => setMenu(null)}>
                <MenuPanel which={menu} data={data} />
              </div>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="max-h-[calc(100svh-108px)] overflow-y-auto border-t border-line bg-paper px-5 pb-6 pt-2 lg:hidden">
            <nav className="flex flex-col">
              {order.map((k) => (
                <details key={k} className="group border-b border-line/70">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 font-display text-xl font-semibold">
                    {t(k)}
                    <ChevronDown size={18} className="text-muted transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-4" onClick={() => setMobileOpen(false)}>
                    <MenuPanel which={k} data={data} compact />
                  </div>
                </details>
              ))}
            </nav>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="rounded-full border border-line bg-card px-3.5 py-2">
                <LanguageSwitcher />
              </div>
              <Link href="/#quote" onClick={() => setMobileOpen(false)} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-paper">
                {t("quote")} <ArrowRight size={15} className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

function MenuPanel({ which, data, compact }: { which: MenuKey; data: NavData; compact?: boolean }) {
  const t = useTranslations("nav");
  const tp = useTranslations("packages");
  const locale = useLocale();
  const cols = compact ? "grid gap-6" : "grid gap-8 sm:grid-cols-[0.9fr_1.4fr]";

  if (which === "flights")
    return (
      <div className={cols}>
        <div>
          <Feature href="/#search" icon={<Plane size={18} />} title={t("searchFlights")} desc={t("searchFlightsDesc")} />
          <Feature href={whatsappLink(data.whatsapp)} external icon={<WhatsAppIcon className="size-[18px]" />} title="WhatsApp" desc={t("whatsappDesc")} />
        </div>
        <div>
          <Heading>{t("popularRoutes")}</Heading>
          <ul className="grid grid-cols-2 gap-1">
            {popularRoutes.map((r) => (
              <li key={r.destination}>
                <Link href={`/?flightTo=${r.destination}#search`} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-sand">
                  {t("flightsTo", { city: r.name })}
                  <span className="tabular text-xs text-muted">{r.destination}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );

  if (which === "packages") {
    const cats = ["umrah", "hajj", "ziarat", "tour"].filter((c) => data.packages.some((p) => p.category === c));
    return (
      <div className={cols}>
        <div>
          <Heading>{t("categories")}</Heading>
          <ul className="grid gap-1">
            {cats.map((c) => (
              <li key={c}>
                <Link href={`/packages?category=${c}`} className="flex items-center justify-between rounded-lg px-3 py-2 text-[15px] font-medium hover:bg-sand">
                  {tp(c)}
                  <span className="text-xs font-normal text-muted">{data.packages.filter((p) => p.category === c).length}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/packages" className="mt-3 inline-flex items-center gap-1.5 px-3 text-sm font-medium text-accent">
            {t("allPackages")} <ArrowRight size={14} className="rtl:-scale-x-100" />
          </Link>
        </div>
        <ul className="grid gap-1 sm:grid-cols-2">
          {data.packages.slice(0, compact ? 4 : 6).map((p) => (
            <li key={p.slug}>
              <Link href={`/packages/${p.slug}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-sand">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-sand">
                  <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{p.title}</span>
                  <span className="tabular block text-xs text-muted">{t("fromPrice", { price: formatEur(p.priceEur, locale) })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (which === "offers")
    return (
      <div>
        <Heading>{t("currentOffers")}</Heading>
        {data.offers.length ? (
          <ul className="grid gap-1 sm:grid-cols-2">
            {data.offers.map((o) => (
              <li key={o.id}>
                <Link href="/#offers" className="flex items-center gap-3 rounded-lg p-2 hover:bg-sand">
                  <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-sand">
                    <Image src={o.image} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="text-sm font-medium">{o.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 text-sm text-muted">{t("noOffers")}</p>
        )}
      </div>
    );

  if (which === "about")
    return (
      <div className={compact ? "grid gap-1" : "grid gap-2 sm:grid-cols-3"}>
        <Feature href="/#about" icon={<UserRound size={18} />} title={t("aboutUs")} desc={t("aboutUsDesc")} />
        <Feature href="/#reviews" icon={<Star size={18} />} title={t("reviews")} desc={t("reviewsDesc").replace("4.9", data.rating.toFixed(1))} />
        <Feature href="/#contact" icon={<MapPin size={18} />} title={t("offices")} desc={t("officesDesc")} />
      </div>
    );

  if (which === "blog")
    return (
      <div>
        <Heading>{t("latestPosts")}</Heading>
        <ul className="grid gap-1">
          {data.posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 hover:bg-sand">
                <span className="text-[15px] font-medium">{p.title}</span>
                <span className="tabular shrink-0 text-xs text-muted">{formatDate(p.date, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="mt-3 inline-flex items-center gap-1.5 px-3 text-sm font-medium text-accent">
          {t("allPosts")} <ArrowRight size={14} className="rtl:-scale-x-100" />
        </Link>
      </div>
    );

  // contact
  return (
    <div className={compact ? "grid gap-1" : "grid gap-2 sm:grid-cols-2"}>
      <Feature href={whatsappLink(data.whatsapp)} external icon={<WhatsAppIcon className="size-[18px]" />} title="WhatsApp" desc={t("whatsappDesc")} />
      {data.phone && <Feature href={telLink(data.phone)} external icon={<Phone size={18} />} title={t("callUs")} desc={data.phone} />}
      <Feature href="/#quote" icon={<FileText size={18} />} title={t("quote")} desc={t("quoteDesc")} />
      <Feature href="/#contact" icon={<MapPin size={18} />} title={t("offices")} desc={t("officesDesc")} />
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted">{children}</p>;
}

function Feature({ href, icon, title, desc, external }: { href: string; icon: ReactNode; title: string; desc: string; external?: boolean }) {
  const inner = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">{icon}</span>
      <span>
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
    </>
  );
  const cls = "flex items-start gap-3 rounded-xl p-3 transition hover:bg-sand";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}
