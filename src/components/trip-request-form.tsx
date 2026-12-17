"use client";

import { useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Mail, Minus, Plus } from "lucide-react";
import { saveTripRequest } from "@/app/actions";
import { whatsappLink } from "@/lib/site";
import {
  buildMessage,
  newRef,
  pilgrimage,
  type FormConfig,
  type RoomType,
  type Service,
  type TripRequest,
} from "@/lib/trip-request";
import { WhatsAppIcon } from "./icons";
import { Link } from "@/i18n/navigation";

export type PackageOption = {
  slug: string;
  title: string;
  category: string;
  rooms: RoomType[];
};

type Initial = Partial<{
  service: Service;
  packageSlug: string;
  room: RoomType;
  travelMonth: string;
  adults: number;
  to: string;
}>;

type Errors = Partial<Record<"name" | "phone" | "email" | "to" | "returnDate", string>>;

const input =
  "w-full rounded-lg border border-line bg-card px-3.5 py-3 text-[15px] outline-none transition-colors placeholder:text-muted/50 hover:border-muted/40 focus:border-ink aria-[invalid=true]:border-red-600";

export function TripRequestForm({
  packages,
  whatsapp,
  email: agencyEmail,
  config,
  initial = {},
}: {
  packages: PackageOption[];
  whatsapp: string;
  email: string;
  config: FormConfig;
  initial?: Initial;
}) {
  const services = config.services;
  const max = config.maxTravellers;
  const t = useTranslations("request");
  const tm = useTranslations("msg");
  const tr = useTranslations("rooms");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);

  const [service, setService] = useState<Service>(
    initial.service && services.includes(initial.service) ? initial.service : services[0],
  );
  const [packageSlug, setPackageSlug] = useState(initial.packageSlug ?? "");
  const [room, setRoom] = useState<RoomType | "">(initial.room ?? "");
  const [oneWay, setOneWay] = useState(false);
  const [adults, setAdults] = useState(initial.adults ?? 2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<{ ref: string; wa: string; mail: string } | null>(null);
  const [, startSave] = useTransition();

  const isPilgrimage = pilgrimage.includes(service);
  const servicePackages = packages.filter((p) => p.category === service);
  const selected = packages.find((p) => p.slug === packageSlug);

  function chooseService(s: Service) {
    setService(s);
    if (selected && selected.category !== s) setPackageSlug("");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel = submitter?.value === "email" ? "email" : "whatsapp";
    const f = new FormData(e.currentTarget);
    const get = (k: string) => {
      const v = String(f.get(k) ?? "").trim();
      return v || undefined;
    };

    const req: TripRequest = {
      ref: newRef(),
      service,
      name: get("name") ?? "",
      phone: get("phone") ?? "",
      email: get("email"),
      adults,
      children,
      infants,
      packageSlug: isPilgrimage ? packageSlug || undefined : undefined,
      packageTitle: isPilgrimage ? selected?.title : undefined,
      room: isPilgrimage && room ? room : undefined,
      from: get("from"),
      to: get("to"),
      oneWay: service === "flights" ? oneWay : undefined,
      departDate: get("departDate"),
      returnDate: oneWay ? undefined : get("returnDate"),
      travelMonth: get("travelMonth"),
      flexible: f.get("flexible") === "on" || undefined,
      nationality: service === "visa" ? get("nationality") : undefined,
      message: get("message"),
      locale,
    };

    const errs: Errors = {};
    if (req.name.length < 2) errs.name = t("errors.required");
    if (req.phone.replace(/\D/g, "").length < 8) errs.phone = t("errors.phone");
    if (config.requireEmail && !req.email) errs.email = t("errors.required");
    else if (req.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.email)) errs.email = t("errors.email");
    if ((service === "flights" || service === "hotel" || service === "visa") && !req.to) errs.to = t("errors.required");
    if (req.departDate && req.returnDate && req.returnDate < req.departDate) errs.returnDate = t("errors.dates");
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }

    const text = buildMessage(req, {
      heading: tm("heading"),
      ref: tm("ref"),
      service: t(`services.${service}`),
      name: t("name"),
      phone: t("phone"),
      email: t("email"),
      travellers: tm("travellers"),
      adults: t("adults").toLowerCase(),
      children: t("children").toLowerCase(),
      infants: t("infants").toLowerCase(),
      package: t("package"),
      room: t("room"),
      roomName: req.room ? tr(req.room) : undefined,
      route: tm("route"),
      city: t("city"),
      dates: tm("dates"),
      month: t("month"),
      nationality: t("nationality"),
      flexible: t("flexible"),
      oneWay: t("oneWay"),
      message: t("message").replace(/[?؟]$/, ""),
      sentFrom: tm("sentFrom"),
    });

    const wa = whatsappLink(whatsapp, text);
    const subject = `${tm("heading")} ${req.ref} · ${t(`services.${service}`)} · ${req.name}`;
    const mail = `mailto:${agencyEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      text.replace(/[*_]/g, ""),
    )}`;

    // Open synchronously inside the click so browsers don't block it.
    if (channel === "whatsapp") window.open(wa, "_blank", "noopener");
    else window.location.assign(mail);

    setDone({ ref: req.ref, wa, mail });
    startSave(async () => {
      await saveTripRequest({
        ...req,
        channel,
        room: req.room,
        flexible: req.flexible,
      });
    });
  }

  if (done) {
    return (
      <div className="rounded-xl bg-accent-soft p-6 sm:p-8">
        <p className="text-[17px] leading-relaxed text-accent">
          {t("done", { ref: done.ref })}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={done.wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-whatsapp px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-95 active:scale-[0.98]">
            <WhatsAppIcon className="size-4" /> {t("openWhatsapp")}
          </a>
          <a href={done.mail} className="inline-flex items-center gap-2 rounded-lg border border-accent/30 px-4 py-2.5 text-sm font-medium text-accent transition hover:bg-white/50 active:scale-[0.98]">
            <Mail size={16} /> {t("openEmail")}
          </a>
          <button type="button" onClick={() => setDone(null)} className="px-2 py-2.5 text-sm text-accent underline underline-offset-4">
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8">
      <fieldset>
        <legend className="mb-3 text-sm font-medium">{t("service")}</legend>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="radio" name="service" value={s} checked={service === s} onChange={() => chooseService(s)} className="peer sr-only" />
              <span className="block rounded-lg border border-line bg-card px-3.5 py-2 text-sm transition-colors hover:border-muted/50 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {t(`services.${s}`)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-medium">{t("trip")}</legend>

        {isPilgrimage && (
          <>
            <Field label={t("package")}>
              <select value={packageSlug} onChange={(e) => setPackageSlug(e.target.value)} className={input}>
                <option value="">{t("anyPackage")}</option>
                {servicePackages.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.title}</option>
                ))}
              </select>
            </Field>
            <Field label={t("room")}>
              <select value={room} onChange={(e) => setRoom(e.target.value as RoomType | "")} className={input}>
                <option value="">—</option>
                {(selected?.rooms.length ? selected.rooms : config.rooms).map((r) => (
                  <option key={r} value={r}>{tr(r)}</option>
                ))}
              </select>
            </Field>
            <Field label={t("month")}>
              <input name="travelMonth" type="month" defaultValue={initial.travelMonth} className={input} />
            </Field>
          </>
        )}

        {service === "flights" && (
          <>
            <div className="flex gap-2 sm:col-span-2">
              {[false, true].map((ow) => (
                <button key={String(ow)} type="button" onClick={() => setOneWay(ow)} aria-pressed={oneWay === ow}
                  className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${oneWay === ow ? "bg-sand font-medium" : "text-muted hover:text-ink"}`}>
                  {ow ? t("oneWay") : t("roundTrip")}
                </button>
              ))}
            </div>
            <Field label={t("from")}>
              <input name="from" list="departure-cities" defaultValue={config.departureCities[0] ?? ""} className={input} />
              <datalist id="departure-cities">
                {config.departureCities.map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>
            <Field label={t("to")} error={errors.to}>
              <input name="to" defaultValue={initial.to} placeholder={t("toPlaceholder")} aria-invalid={!!errors.to} className={input} />
            </Field>
            <Field label={t("depart")}>
              <input name="departDate" type="date" className={input} />
            </Field>
            {!oneWay && (
              <Field label={t("return")} error={errors.returnDate}>
                <input name="returnDate" type="date" aria-invalid={!!errors.returnDate} className={input} />
              </Field>
            )}
          </>
        )}

        {service === "hotel" && (
          <>
            <Field label={t("city")} error={errors.to} wide>
              <input name="to" defaultValue={initial.to} placeholder={t("cityPlaceholder")} aria-invalid={!!errors.to} className={input} />
            </Field>
            <Field label={t("checkIn")}>
              <input name="departDate" type="date" className={input} />
            </Field>
            <Field label={t("checkOut")} error={errors.returnDate}>
              <input name="returnDate" type="date" aria-invalid={!!errors.returnDate} className={input} />
            </Field>
          </>
        )}

        {service === "visa" && (
          <>
            <Field label={t("country")} error={errors.to}>
              <input name="to" defaultValue={initial.to} aria-invalid={!!errors.to} className={input} />
            </Field>
            <Field label={t("nationality")}>
              <input name="nationality" placeholder={t("nationalityPlaceholder")} className={input} />
            </Field>
            <Field label={t("month")}>
              <input name="travelMonth" type="month" defaultValue={initial.travelMonth} className={input} />
            </Field>
          </>
        )}

        {(service === "holiday" || service === "other") && (
          <>
            <Field label={t("to")}>
              <input name="to" defaultValue={initial.to} placeholder={t("toPlaceholder")} className={input} />
            </Field>
            <Field label={t("month")}>
              <input name="travelMonth" type="month" defaultValue={initial.travelMonth} className={input} />
            </Field>
          </>
        )}

        {/* Sits beside the last date field when that row has a free cell. */}
        <label className="flex items-center gap-2.5 text-sm sm:self-end sm:pb-3.5">
          <input type="checkbox" name="flexible" className="size-4 accent-accent" />
          {t("flexible")}
        </label>

        <div className="grid grid-cols-3 items-end gap-2 sm:col-span-2 sm:gap-3">
          <Stepper label={t("adults")} value={adults} min={1} max={max} onChange={setAdults} />
          <Stepper label={t("children")} hint={t("childrenHint")} value={children} max={max} onChange={setChildren} />
          <Stepper label={t("infants")} hint={t("infantsHint")} value={infants} max={max} onChange={setInfants} />
        </div>

      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-medium">{t("you")}</legend>
        <Field label={t("name")} error={errors.name}>
          <input name="name" autoComplete="name" aria-invalid={!!errors.name} className={input} />
        </Field>
        <Field label={t("phone")} hint={t("phoneHint")} error={errors.phone}>
          <input name="phone" type="tel" autoComplete="tel" dir="ltr" defaultValue="+34 " aria-invalid={!!errors.phone} className={`${input} tabular`} />
        </Field>
        <Field label={<>{t("email")} {!config.requireEmail && <span className="font-normal text-muted">({t("optional")})</span>}</>} error={errors.email} wide>
          <input name="email" type="email" autoComplete="email" dir="ltr" aria-invalid={!!errors.email} className={input} />
        </Field>
        <Field label={t("message")} wide>
          <textarea name="message" rows={3} placeholder={t("messagePlaceholder")} className={input} />
        </Field>
      </fieldset>

      <div className="grid gap-4 border-t border-line pt-6">
        <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
          <button type="submit" value="whatsapp" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-whatsapp px-5 py-3.5 text-[15px] font-medium text-white shadow-soft transition hover:brightness-95 active:scale-[0.98]">
            <WhatsAppIcon className="size-5" /> {t("sendWhatsapp")}
          </button>
          <button type="submit" value="email" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-card px-5 py-3.5 text-[15px] font-medium transition hover:border-ink active:scale-[0.98]">
            <Mail size={18} /> {t("sendEmail")}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          {t.rich("consent", {
            link: (chunks) => (
              <Link href="/legal/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  error,
  wide,
  children,
}: {
  label: ReactNode;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`grid content-start gap-1.5 text-sm ${wide ? "sm:col-span-2" : ""}`}>
      <span className="font-medium">{label}</span>
      {children}
      {error ? (
        <span className="text-xs text-red-700" role="alert">{error}</span>
      ) : hint ? (
        <span className="text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

function Stepper({
  label,
  hint,
  value,
  min = 0,
  max = 20,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const btn = "grid size-8 place-items-center sm:size-9 rounded-md text-muted transition hover:bg-sand hover:text-ink disabled:opacity-30 active:scale-95";
  return (
    <div className="grid min-w-0 gap-1.5 text-sm">
      <span id={id} className="font-medium">
        {label}
        {hint && <span className="block text-xs font-normal text-muted">{hint}</span>}
      </span>
      <div role="group" aria-labelledby={id} className="flex items-center justify-between rounded-lg border border-line bg-card p-1">
        <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`${label} −1`}>
          <Minus size={15} />
        </button>
        <span className="tabular min-w-6 text-center text-[15px] font-medium" aria-live="polite">{value}</span>
        <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`${label} +1`}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}
