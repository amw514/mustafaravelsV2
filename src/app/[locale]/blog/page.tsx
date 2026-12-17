import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { api, convexConfigured, fetchQuery } from "@/lib/convex-server";
import { PostCard } from "@/components/post-card";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return { title: `${t("title")} — Mustafa Travels`, description: t("subtitle") };
}

export default async function Blog({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const posts = convexConfigured ? await fetchQuery(api.posts.listPublished, {}) : [];
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t("title")}</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">{t("subtitle")}</p>
      {posts.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <PostCard key={p._id} post={p} locale={locale} />)}
        </div>
      ) : (
        <p className="mt-12 text-muted">{t("empty")}</p>
      )}
    </div>
  );
}
