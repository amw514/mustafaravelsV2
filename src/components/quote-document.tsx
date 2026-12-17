import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import type { SiteSettings } from "@/lib/convex-server";
import { eur, quoteTotals, type QuoteLine } from "@/lib/quote";
import { whatsappLink } from "@/lib/site";
import { formatDate } from "@/lib/trip-request";
import { LogoMark } from "./logo";
import { WhatsAppIcon } from "./icons";
import { PrintButton } from "./print-button";

export type QuoteView = {
  ref: string;
  status: string;
  title: string;
  customer: { name: string };
  route?: string;
  departDate?: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  items: QuoteLine[];
  discount?: number;
  included: string[];
  notes?: string;
  validUntil: string;
  depositPercent: number;
  terms: string;
};

// The quote as the customer sees it. Used by the public quote page and as
// the live preview in the admin editor.
export async function QuoteDocument({
  q,
  locale,
  settings,
  actions = true,
}: {
  q: QuoteView;
  locale: string;
  settings: SiteSettings;
  actions?: boolean;
}) {
  const t = await getTranslations({ locale, namespace: "quote" });
  const tr = await getTranslations({ locale, namespace: "request" });
  const totals = quoteTotals(q);
  const expired = q.validUntil < new Date().toISOString().slice(0, 10) && q.status !== "accepted";
  const people = [
    `${q.adults} ${tr("adults").toLowerCase()}`,
    q.children ? `${q.children} ${tr("children").toLowerCase()}` : "",
    q.infants ? `${q.infants} ${tr("infants").toLowerCase()}` : "",
  ].filter(Boolean).join(", ");
  const dates = [q.departDate, q.returnDate].filter(Boolean).map((d) => formatDate(d!, locale)).join(" → ");

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-6 sm:px-8 print:max-w-none print:p-0">
      <header className="flex items-start justify-between gap-6 border-b border-line pb-6">
        <div className="flex items-center gap-3">
          <LogoMark className="size-11" />
          <div>
            <p className="text-sm text-muted">{t("ref")} <span className="tabular font-medium text-ink" dir="ltr">{q.ref}</span></p>
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{q.title}</h1>
          </div>
        </div>
        <p className={`shrink-0 rounded-md px-2.5 py-1 text-sm ${expired ? "bg-amber-100 text-amber-900" : "bg-accent-soft text-accent"}`}>
          {expired ? t("expired", { date: formatDate(q.validUntil, locale) }).split(".")[0] : t("valid", { date: formatDate(q.validUntil, locale) })}
        </p>
      </header>

      {expired && <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">{t("expired", { date: formatDate(q.validUntil, locale) })}</p>}

      <dl className="mt-6 grid gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-2">
        <Fact label={t("for")} value={q.customer.name} />
        <Fact label={t("travellers")} value={people} />
        {q.route && <Fact label={t("route")} value={q.route} ltr />}
        {dates && <Fact label={t("dates")} value={dates} />}
      </dl>

      <table className="mt-8 w-full text-[15px]">
        <thead>
          <tr className="border-b border-line text-start text-xs text-muted">
            <th className="pb-2 text-start font-normal">{t("item")}</th>
            <th className="pb-2 text-end font-normal">{t("qty")}</th>
            <th className="pb-2 text-end font-normal">{t("price")}</th>
            <th className="pb-2 text-end font-normal">{t("total")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {q.items.map((i, n) => (
            <tr key={n} className="align-top">
              <td className="py-3 pe-4">
                <span className="me-2 rounded bg-sand px-1.5 py-0.5 text-xs text-muted">{t(`kinds.${i.kind}`)}</span>
                <span className="font-medium">{i.title}</span>
                {i.detail && <span className="mt-1 block text-sm text-muted">{i.detail}</span>}
              </td>
              <td className="tabular py-3 text-end">{i.qty}</td>
              <td className="tabular py-3 text-end">{i.unitPrice ? eur(i.unitPrice, locale) : "—"}</td>
              <td className="tabular py-3 text-end font-medium">{i.unitPrice ? eur(i.qty * i.unitPrice, locale) : t("free")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 ms-auto grid max-w-xs gap-1.5 border-t border-line pt-4 text-[15px]">
        {totals.discount > 0 && (
          <>
            <Row label={t("subtotal")} value={eur(totals.subtotal, locale)} />
            <Row label={t("discount")} value={`− ${eur(totals.discount, locale)}`} />
          </>
        )}
        <Row label={t("total")} value={eur(totals.total, locale)} strong />
        {totals.perPerson !== undefined && <p className="text-end text-sm text-muted">{t("perPerson", { amount: eur(totals.perPerson, locale) })}</p>}
        {totals.deposit !== undefined && <Row label={t("deposit", { percent: q.depositPercent })} value={eur(totals.deposit, locale)} />}
      </div>

      {q.included.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-medium">{t("included")}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.included.map((x) => (
              <li key={x} className="flex gap-2.5 text-[15px]"><Check size={17} className="mt-0.5 shrink-0 text-accent" />{x}</li>
            ))}
          </ul>
        </section>
      )}

      {q.notes && (
        <section className="mt-8">
          <h2 className="text-sm font-medium">{t("notes")}</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{q.notes}</p>
        </section>
      )}

      {actions && <div className="mt-10 flex flex-wrap gap-3 print:hidden">
        {!expired && (
          <a href={whatsappLink(settings.whatsapp, t("acceptMsg", { ref: q.ref }))} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-whatsapp px-5 py-3 font-medium text-white transition hover:brightness-95">
            <WhatsAppIcon className="size-5" /> {t("accept")}
          </a>
        )}
        <a href={whatsappLink(settings.whatsapp, t("questionMsg", { ref: q.ref }))} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-5 py-3 font-medium hover:border-ink">
          {t("question")}
        </a>
        <PrintButton label={t("print")} />
      </div>}

      <footer className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-muted">
        <p>{q.terms}</p>
        <p className="mt-3" dir="ltr">
          Mustafa Travels & Tours S.L. · {settings.offices[0]?.address} · {settings.phones[0]} · {settings.email}
        </p>
      </footer>
    </article>
  );
}

function Fact({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="bg-card p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium" dir={ltr ? "ltr" : undefined}>{value}</dd>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "font-display text-xl font-semibold" : "text-muted"}`}>
      <span>{label}</span>
      <span className="tabular text-ink">{value}</span>
    </div>
  );
}
