import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { api, convexConfigured, fetchQuery, getSiteData } from "@/lib/convex-server";
import { QuoteDocument } from "@/components/quote-document";
import { MarkViewed } from "./client";

export const dynamic = "force-dynamic";

// Private link: keep it out of search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = { params: Promise<{ locale: string; token: string }> };

export default async function QuotePage({ params }: Props) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  if (!convexConfigured) notFound();
  const [q, { settings }] = await Promise.all([fetchQuery(api.quotes.byToken, { token }), getSiteData()]);
  if (!q) notFound();
  return (
    <>
      <MarkViewed token={token} />
      <QuoteDocument q={q} locale={locale} settings={settings} />
    </>
  );
}
