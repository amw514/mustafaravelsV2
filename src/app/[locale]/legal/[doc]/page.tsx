import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSiteData } from "@/lib/convex-server";
import { legalDocs, legalText, type LegalDoc } from "@/content/legal";
import { RichText } from "@/components/rich-text";

type Props = { params: Promise<{ locale: string; doc: string }> };

const UPDATED = "2026-12-14";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, doc } = await params;
  if (!legalDocs.includes(doc as LegalDoc)) return {};
  const { settings, legal } = await getSiteData();
  const { title } = legalText(doc as LegalDoc, locale, { ...legal, email: settings.email, phone: settings.phones[0], updated: UPDATED });
  return { title: `${title} — Mustafa Travels` };
}

export default async function LegalPage({ params }: Props) {
  const { locale, doc } = await params;
  if (!legalDocs.includes(doc as LegalDoc)) notFound();
  setRequestLocale(locale);
  const { settings, legal } = await getSiteData();
  const { title, body, lang } = legalText(doc as LegalDoc, locale, {
    ...legal,
    email: settings.email,
    phone: settings.phones[0],
    updated: UPDATED,
  });
  return (
    <article lang={lang} dir="ltr" className="mx-auto max-w-3xl px-5 pb-24 pt-10 sm:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">{title}</h1>
      <div className="mt-8 space-y-4 leading-relaxed text-ink/85">
        <RichText source={body} />
      </div>
    </article>
  );
}
