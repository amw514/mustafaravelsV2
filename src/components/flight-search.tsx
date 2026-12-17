"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeftRight, ChevronDown, Minus, Plane, Plus } from "lucide-react";
import { aviasalesUrl, type Cabin, type Place } from "@/lib/flights";
import { whatsappLink } from "@/lib/site";

const BARCELONA: Place = { code: "BCN", name: "Barcelona", country: "Spain", type: "city" };
const today = () => new Date().toISOString().slice(0, 10);

export function FlightSearch({
  marker,
  whatsapp,
  whiteLabelHost,
  initialTo,
}: {
  marker: string;
  whatsapp: string;
  whiteLabelHost?: string;
  initialTo?: Place;
}) {
  const t = useTranslations("search");
  const locale = useLocale();
  const [from, setFrom] = useState<Place | null>(BARCELONA);
  const [to, setTo] = useState<Place | null>(initialTo ?? null);
  const [oneWay, setOneWay] = useState(false);
  const [depart, setDepart] = useState("");
  const [ret, setRet] = useState("");
  const [pax, setPax] = useState({ adults: 1, children: 0, infants: 0 });
  const [cabin, setCabin] = useState<Cabin>("economy");
  const [error, setError] = useState<string>();

  const total = pax.adults + pax.children + pax.infants;

  function search() {
    if (!from || !to) return setError(t("pickPlace"));
    if (!depart) return setError(t("needDate"));
    setError(undefined);
    const url = aviasalesUrl(
      {
        origin: from.code,
        destination: to.code,
        depart,
        return: oneWay ? undefined : ret || undefined,
        ...pax,
        cabin,
      },
      marker,
      locale,
      whiteLabelHost,
    );
    window.open(url, "_blank", "noopener");
  }

  const askText = [
    t("askUs"),
    from && to ? `${from.name} (${from.code}) → ${to.name} (${to.code})` : "",
    depart ? `${depart}${!oneWay && ret ? ` → ${ret}` : ""}` : "",
    `${total} ${t("passengers").toLowerCase()}, ${t(cabin)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
        {[false, true].map((ow) => (
          <button
            key={String(ow)}
            type="button"
            aria-pressed={oneWay === ow}
            onClick={() => setOneWay(ow)}
            className={`rounded-md px-3 py-1.5 transition-colors ${oneWay === ow ? "bg-sand font-medium" : "text-muted hover:text-ink"}`}
          >
            {ow ? t("oneWay") : t("return")}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
        className="grid gap-px overflow-visible rounded-xl bg-line lg:grid-cols-[1fr_auto_1fr_0.8fr_0.8fr_1fr_auto]"
      >
        <PlaceInput label={t("from")} value={from} onChange={setFrom} placeholder={t("toPlaceholder")} className="rounded-t-xl lg:rounded-s-xl lg:rounded-tr-none rtl:lg:rounded-tl-none" />
        <button
          type="button"
          aria-label={t("swap")}
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="hidden place-items-center bg-card px-2 text-muted transition hover:text-ink lg:grid"
        >
          <ArrowLeftRight size={16} />
        </button>
        <PlaceInput label={t("to")} value={to} onChange={setTo} placeholder={t("toPlaceholder")} />
        <DateField label={t("depart")} value={depart} min={today()} onChange={(v) => {
          setDepart(v);
          if (ret && ret < v) setRet("");
        }} />
        <DateField label={t("return")} value={oneWay ? "" : ret} min={depart || today()} disabled={oneWay} onChange={setRet} />
        <Passengers pax={pax} setPax={setPax} cabin={cabin} setCabin={setCabin} />
        <button className="flex items-center justify-center gap-2 rounded-b-xl bg-ink px-6 py-4 text-[15px] font-medium text-paper transition hover:bg-accent active:scale-[0.99] lg:rounded-e-xl lg:rounded-bl-none rtl:lg:rounded-br-none">
          <Plane size={17} className="rtl:-scale-x-100" /> {t("search")}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        {error ? <p className="text-red-700" role="alert">{error}</p> : <p className="text-muted">{t("partner")}</p>}
        <a href={whatsappLink(whatsapp, askText)} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
          {t("askUs")}
        </a>
      </div>
    </div>
  );
}

function PlaceInput({
  label,
  value,
  onChange,
  placeholder,
  className = "",
}: {
  label: string;
  value: Place | null;
  onChange: (p: Place | null) => void;
  placeholder: string;
  className?: string;
}) {
  const locale = useLocale();
  const id = useId();
  const [text, setText] = useState(value ? value.name : "");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  // Keep the text in sync when the value changes from outside (swap button).
  const [shown, setShown] = useState(value);
  if (value !== shown) {
    setShown(value);
    setText(value ? value.name : "");
  }

  useEffect(() => {
    if (!open || text.trim().length < 2 || (value && text === value.name)) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places?term=${encodeURIComponent(text)}&locale=${locale}`, { signal: ctrl.signal });
        setResults(res.ok ? await res.json() : []);
        setActive(0);
      } catch {
        /* aborted or offline: keep previous results */
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [text, open, locale, value]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function choose(p: Place) {
    onChange(p);
    setText(p.name);
    setOpen(false);
  }

  return (
    <div ref={boxRef} className={`relative bg-card px-4 py-3 ${className}`}>
      <label htmlFor={id} className="block text-xs text-muted">{label}</label>
      <div className="flex items-baseline gap-2">
        <input
          id={id}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onFocus={(e) => {
            e.target.select();
            setOpen(true);
          }}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            if (value) onChange(null);
          }}
          onKeyDown={(e) => {
            if (!open || !results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "Escape") setOpen(false);
          }}
          className="w-full min-w-0 truncate bg-transparent text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-muted/60"
        />
        {value && <span className="tabular shrink-0 text-xs text-muted">{value.code}</span>}
      </div>
      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-auto rounded-xl border border-line bg-card p-1 shadow-soft">
          {results.map((p, i) => (
            <li
              key={`${p.type}-${p.code}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(p);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${i === active ? "bg-sand" : ""}`}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="block text-xs text-muted">{p.country}</span>
              </span>
              <span className="tabular shrink-0 rounded bg-paper px-1.5 py-0.5 text-xs">{p.code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DateField({
  label,
  value,
  min,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  disabled?: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <label className={`bg-card px-4 py-3 ${disabled ? "opacity-45" : ""}`}>
      <span className="block text-xs text-muted">{label}</span>
      <input
        type="date"
        value={value}
        min={min}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent text-[15px] font-medium outline-none"
      />
    </label>
  );
}

function Passengers({
  pax,
  setPax,
  cabin,
  setCabin,
}: {
  pax: { adults: number; children: number; infants: number };
  setPax: (p: { adults: number; children: number; infants: number }) => void;
  cabin: Cabin;
  setCabin: (c: Cabin) => void;
}) {
  const t = useTranslations("search");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const total = pax.adults + pax.children + pax.infants;

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const rows: { key: keyof typeof pax; min: number }[] = [
    { key: "adults", min: 1 },
    { key: "children", min: 0 },
    { key: "infants", min: 0 },
  ];

  return (
    <div ref={ref} className="relative bg-card">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex h-full w-full items-center justify-between gap-2 px-4 py-3 text-start">
        <span>
          <span className="block text-xs text-muted">{t("passengers")}</span>
          <span className="tabular block text-[15px] font-medium">
            {total} · {t(cabin)}
          </span>
        </span>
        <ChevronDown size={16} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute end-0 top-full z-30 mt-1 w-72 rounded-xl border border-line bg-card p-4 shadow-soft">
          {rows.map(({ key, min }) => {
            const value = pax[key];
            // Airlines allow one lap infant per adult and 9 seats per booking.
            const maxFor = key === "infants" ? pax.adults : 9 - (total - value);
            return (
              <div key={key} className="flex items-center justify-between py-2 text-sm">
                <span>{t(key)}</span>
                <span className="flex items-center gap-3">
                  <button type="button" aria-label={`${t(key)} −1`} disabled={value <= min}
                    onClick={() => setPax({ ...pax, [key]: value - 1, ...(key === "adults" && pax.infants > value - 1 ? { infants: value - 1 } : {}) })}
                    className="grid size-8 place-items-center rounded-md border border-line disabled:opacity-30">
                    <Minus size={14} />
                  </button>
                  <span className="tabular w-4 text-center font-medium">{value}</span>
                  <button type="button" aria-label={`${t(key)} +1`} disabled={value >= maxFor}
                    onClick={() => setPax({ ...pax, [key]: value + 1 })}
                    className="grid size-8 place-items-center rounded-md border border-line disabled:opacity-30">
                    <Plus size={14} />
                  </button>
                </span>
              </div>
            );
          })}
          <div className="mt-2 flex gap-1 border-t border-line pt-3">
            {(["economy", "business"] as const).map((c) => (
              <button key={c} type="button" aria-pressed={cabin === c} onClick={() => setCabin(c)}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm ${cabin === c ? "bg-ink text-paper" : "bg-sand"}`}>
                {t(c)}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full rounded-md py-2 text-sm font-medium text-accent hover:bg-sand">
            {t("done")}
          </button>
        </div>
      )}
    </div>
  );
}
