import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import type { Id } from "../../../../../../convex/_generated/dataModel";
import { defaultQuotes } from "../../../../../../convex/seedData";
import { api, fetchQuery, getSiteData } from "@/lib/convex-server";
import { eur, isoDaysFromNow, quotePath, quoteTotals, siteUrl } from "@/lib/quote";
import { whatsappLink } from "@/lib/site";
import { formatDate } from "@/lib/trip-request";
import { QuoteDocument } from "@/components/quote-document";
import { deleteQuote, requireAdmin, setQuoteStatus } from "../../../actions";
import { QuoteEditor, type QuoteDraft } from "./quote-editor";
import { SendPanel } from "./send-panel";

const kindFor: Record<string, QuoteDraft["items"][number]["kind"]> = {
  flights: "flight", hotel: "hotel", visa: "visa", umrah: "package", hajj: "package", ziarat: "package", holiday: "package",
};

export default async function QuoteAdmin({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ inquiry?: string }>;
}) {
  const secret = await requireAdmin();
  const { id } = await params;
  const { inquiry: inquiryId } = await searchParams;
  const [settings, { settings: site }] = await Promise.all([fetchQuery(api.admin.getSettings, { secret }), getSiteData()]);
  const defaults = settings?.quotes ?? defaultQuotes;

  const quote = id === "new" ? null : await fetchQuery(api.admin.getQuote, { secret, id: id as Id<"quotes"> }).catch(() => null);
  if (id !== "new" && !quote) notFound();

  let draft: QuoteDraft;
  if (quote) {
    draft = { ...quote, id: quote._id, inquiryId: quote.inquiryId };
  } else {
    const validUntil = isoDaysFromNow(defaults.validityDays);
    draft = {
      locale: "en", customer: { name: "", phone: "" }, title: "", adults: 2, children: 0, infants: 0,
      items: [], included: [], validUntil, depositPercent: defaults.depositPercent,
    };
    // Starting from an inquiry: carry over what the customer told us.
    const inq = inquiryId ? await fetchQuery(api.admin.getInquiry, { secret, id: inquiryId as Id<"inquiries"> }).catch(() => null) : null;
    if (inq) {
      const pkg = inq.packageSlug ? await fetchQuery(api.packages.bySlug, { slug: inq.packageSlug }) : null;
      const pkgText = pkg ? pkg.text[inq.locale] ?? pkg.text.en : undefined;
      const service = inq.service.charAt(0).toUpperCase() + inq.service.slice(1);
      draft = {
        ...draft,
        inquiryId: inq._id,
        locale: inq.locale,
        customer: { name: inq.name, phone: inq.phone, email: inq.email },
        title: pkgText?.title ?? (inq.to ? `${service} — ${inq.to}` : service),
        route: inq.from && inq.to ? `${inq.from} → ${inq.to}${inq.returnDate ? ` → ${inq.from}` : ""}` : undefined,
        departDate: inq.departDate,
        returnDate: inq.returnDate,
        adults: inq.adults ?? inq.travelers ?? 1,
        children: inq.children ?? 0,
        infants: inq.infants ?? 0,
        items: [{
          kind: kindFor[inq.service] ?? "other",
          title: pkgText?.title ?? "",
          detail: inq.room ? `${inq.room} room` : undefined,
          qty: (inq.adults ?? 1) + (inq.children ?? 0),
          unitPrice: pkg?.priceOptions?.find((o) => o.room === inq.room)?.priceEur ?? pkg?.priceEur ?? 0,
        }],
        included: pkgText?.features ?? [],
        internalNotes: inq.message ? `Customer wrote: ${inq.message}` : undefined,
      };
    }
  }

  // Customer-facing WhatsApp text, in the quote's language.
  let link = "", waUrl = "";
  if (quote) {
    const t = await getTranslations({ locale: quote.locale, namespace: "quote" });
    const totals = quoteTotals(quote);
    link = `${siteUrl()}${quotePath(quote.locale, quote.token)}`;
    const lines = quote.items
      .map((i) => `• ${t(`kinds.${i.kind}`)}: ${i.title} — ${i.unitPrice ? eur(i.qty * i.unitPrice, quote.locale) : t("free")}`)
      .join("\n");
    const text = t("whatsapp", {
      name: quote.customer.name.split(" ")[0],
      ref: quote.ref,
      title: quote.title,
      lines,
      total: eur(totals.total, quote.locale),
      perPerson: totals.perPerson !== undefined ? ` (${t("perPerson", { amount: eur(totals.perPerson, quote.locale) })})` : "",
      date: formatDate(quote.validUntil, quote.locale),
      link,
    });
    waUrl = whatsappLink(quote.customer.phone, text);
  }

  return (
    <>
      <Link href="/admin/quotes" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} /> All quotes
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {quote ? quote.title : "New quote"}
          {quote && <span className="tabular ms-3 align-middle text-sm font-normal text-muted">{quote.ref}</span>}
        </h1>
        {quote && (
          <form action={setQuoteStatus} className="flex items-center gap-1 rounded-lg border border-line bg-card p-1 text-sm">
            <input type="hidden" name="id" value={quote._id} />
            {(["draft", "sent", "accepted", "declined"] as const).map((s) => (
              <button key={s} name="status" value={s} className={`rounded-md px-3 py-1.5 capitalize ${quote.status === s ? "bg-ink text-paper" : "text-muted hover:bg-paper"}`}>
                {s}
              </button>
            ))}
          </form>
        )}
      </div>
      {quote && (
        <div className="mt-5 rounded-xl border border-line bg-card p-4">
          <SendPanel id={quote._id} link={link} whatsappUrl={waUrl} status={quote.status} />
          <p className="mt-3 text-xs text-muted">
            {quote.viewedAt ? `Customer opened it on ${new Date(quote.viewedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.` : "Not opened by the customer yet."}
            {quote.status === "draft" && " Sending or copying the link marks it as sent; drafts can't be opened by customers."}
          </p>
        </div>
      )}

      <div className="mt-6">
        <QuoteEditor key={quote?._id ?? `new-${inquiryId ?? ""}`} draft={draft} />
      </div>

      {quote && (
        <>
          <h2 className="mt-14 text-sm font-medium text-muted">What the customer sees</h2>
          <div className="mt-3 rounded-2xl border border-line bg-paper py-6" lang={quote.locale} dir={quote.locale === "ur" || quote.locale === "ar" ? "rtl" : "ltr"}>
            <QuoteDocument q={{ ...quote, terms: defaults.terms }} locale={quote.locale} settings={site} actions={false} />
          </div>
          <form action={deleteQuote} className="mt-10 border-t border-line pt-6">
            <input type="hidden" name="id" value={quote._id} />
            <button className="text-sm text-red-700 underline underline-offset-4">Delete this quote</button>
          </form>
        </>
      )}
    </>
  );
}
