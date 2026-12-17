// Quote arithmetic, shared by the admin editor (live totals) and the
// customer's quote page so both always show the same numbers.

export type QuoteLine = { kind: string; title: string; detail?: string; qty: number; unitPrice: number };

export function quoteTotals(q: {
  items: QuoteLine[];
  discount?: number;
  adults: number;
  children: number;
  depositPercent: number;
}) {
  const subtotal = round2(q.items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0));
  const discount = Math.min(Math.max(q.discount ?? 0, 0), subtotal);
  const total = round2(subtotal - discount);
  // Infants usually travel on a lap and pay little; don't divide by them.
  const payers = Math.max(q.adults + q.children, 1);
  const perPerson = payers > 1 ? round2(total / payers) : undefined;
  const deposit = q.depositPercent > 0 ? round2((total * q.depositPercent) / 100) : undefined;
  return { subtotal, discount, total, perPerson, deposit };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function eur(amount: number, locale: string) {
  return new Intl.NumberFormat(locale === "ur" ? "ur-PK" : locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Absolute site URL for links sent outside the site (WhatsApp, email).
export function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3100";
}

export function quotePath(locale: string, token: string) {
  return `${locale === "en" ? "" : `/${locale}`}/quote/${token}`;
}

export function isoDaysFromNow(days: number) {
  return new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
}
