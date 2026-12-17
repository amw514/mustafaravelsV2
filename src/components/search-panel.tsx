"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, BedDouble, FileCheck2, Plane, type LucideIcon } from "lucide-react";
import { FlightSearch } from "./flight-search";
import type { Place } from "@/lib/flights";

type Tab = "flights" | "hotel" | "umrah" | "hajj" | "visa";

// Kaaba-like cube for the pilgrimage tabs; lucide has nothing fitting.
function Cube({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
      <path d="M12 3 20 7v10l-8 4-8-4V7l8-4Z" />
      <path d="m4 7 8 4 8-4M12 11v10M4 10.5l8 4 8-4" />
    </svg>
  );
}

const tabs: { key: Tab; label: string; icon: LucideIcon | typeof Cube }[] = [
  { key: "flights", label: "flights", icon: Plane },
  { key: "hotel", label: "hotels", icon: BedDouble },
  { key: "umrah", label: "umrah", icon: Cube },
  { key: "hajj", label: "hajj", icon: Cube },
  { key: "visa", label: "visa", icon: FileCheck2 },
];

export function SearchPanel({
  marker,
  whatsapp,
  services,
  whiteLabelHost,
  initialTo,
}: {
  initialTo?: Place;
  whiteLabelHost?: string;
  marker: string;
  whatsapp: string;
  services: string[]; // enabled request services from admin settings
}) {
  const t = useTranslations();
  const visible = tabs.filter((x) => x.key === "flights" || services.includes(x.key));
  const [tab, setTab] = useState<Tab>("flights");

  return (
    <div id="search" className="scroll-mt-24 rounded-2xl bg-paper p-4 shadow-soft sm:p-6">
      <div role="tablist" className="-mx-1 mb-5 flex gap-1 overflow-x-auto border-b border-line px-1">
        {visible.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 pt-1 text-[15px] transition-colors ${
              tab === key ? "border-accent font-medium text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <Icon size={17} />
            {t(`search.${label}`)}
          </button>
        ))}
      </div>

      {tab === "flights" ? (
        <FlightSearch marker={marker} whatsapp={whatsapp} whiteLabelHost={whiteLabelHost} initialTo={initialTo} />
      ) : (
        <QuoteStarter service={tab} />
      )}
    </div>
  );
}

// Non-flight tabs: collect the basics, then continue in the full request
// form (#quote), which reads these as its starting values.
function QuoteStarter({ service }: { service: Exclude<Tab, "flights"> }) {
  const t = useTranslations();
  const field = "w-full bg-transparent text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-muted/60";
  const place = service === "hotel" ? t("request.city") : service === "visa" ? t("request.country") : null;
  return (
    <form action="#quote" method="get" key={service}>
      <input type="hidden" name="service" value={service} />
      <p className="mb-3 text-sm text-muted">{t("search.quoteTitle")}</p>
      <div className={`grid gap-px overflow-hidden rounded-xl bg-line ${place ? "sm:grid-cols-[1.3fr_1fr_0.7fr_auto]" : "sm:grid-cols-[1fr_0.7fr_auto]"}`}>
        {place && (
          <label className="bg-card px-4 py-3">
            <span className="block text-xs text-muted">{place}</span>
            <input name="to" required placeholder={service === "hotel" ? t("request.cityPlaceholder") : ""} className={field} />
          </label>
        )}
        <label className="bg-card px-4 py-3">
          <span className="block text-xs text-muted">{t("hero.when")}</span>
          <input type="month" name="travelMonth" className={field} />
        </label>
        <label className="bg-card px-4 py-3">
          <span className="block text-xs text-muted">{t("hero.who")}</span>
          <input type="number" name="adults" min={1} max={20} defaultValue={2} className={`${field} tabular`} />
        </label>
        <button className="flex items-center justify-center gap-2 bg-ink px-6 py-4 text-[15px] font-medium text-paper transition hover:bg-accent">
          {t("search.quoteCta")} <ArrowRight size={17} className="rtl:-scale-x-100" />
        </button>
      </div>
    </form>
  );
}
