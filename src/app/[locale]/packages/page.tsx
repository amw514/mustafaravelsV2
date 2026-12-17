import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublishedPackages } from "@/lib/convex-server";
import { languageAlternates } from "@/lib/seo";
import { PackageCard } from "@/components/package-card";
import { PackageTabs } from "@/components/package-tabs";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "packages" });
  return { title: `${t("title")} — Mustafa Travels`, description: t("subtitle"), alternates: languageAlternates("/packages") };
}

export default async function PackagesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("packages");
  const packages = await getPublishedPackages();
  const tabs = ["all", "umrah", "hajj", "ziarat", "tour"] as const;

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t("title")}</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">{t("subtitle")}</p>
      <div className="mt-10">
        <PackageTabs
          key={category ?? "all"}
          initial={tabs.includes(category as (typeof tabs)[number]) ? category : "all"}
          empty={t("empty")}
          tabs={tabs.map((v) => ({ value: v, label: t(v) }))}
          items={packages.map((p) => ({ key: p._id, category: p.category, node: <PackageCard pkg={p} locale={locale} /> }))}
        />
      </div>
    </div>
  );
}
