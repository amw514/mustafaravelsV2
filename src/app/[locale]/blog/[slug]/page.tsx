import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { languageAlternates } from "@/lib/seo";
import { api, convexConfigured, fetchQuery } from "@/lib/convex-server";
import { formatDate } from "@/lib/trip-request";
import { ArticleBody } from "@/components/article-body";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function load(slug: string) {
  return convexConfigured ? await fetchQuery(api.posts.bySlug, { slug }) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await load(slug);
  if (!post) return {};
  const text = post.text[locale] ?? post.text.en;
  return {
    title: `${text.title} — Mustafa Travels`,
    description: text.excerpt,
    alternates: languageAlternates(`/blog/${slug}`),
    openGraph: { type: "article", title: text.title, description: text.excerpt, images: [post.cover], publishedTime: post.date },
  };
}

export default async function Post({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await load(slug);
  if (!post) notFound();
  const t = await getTranslations("blog");
  const tn = await getTranslations("nav");
  const lang = post.text[locale] ? locale : "en";
  const text = post.text[lang];

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-6 sm:px-8">
      <Link href="/blog" className="inline-flex items-center gap-1.5 py-2 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} className="rtl:-scale-x-100" /> {t("back")}
      </Link>
      <div lang={lang} dir={lang === locale ? undefined : "ltr"}>
        <p className="tabular mt-6 text-sm text-muted">
          {formatDate(post.date, locale)} · {t("by", { author: post.author })}
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-5xl">{text.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{text.excerpt}</p>
      </div>
      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-sand">
        <Image src={post.cover} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <div lang={lang} dir={lang === locale ? undefined : "ltr"} className="mt-10 space-y-5 text-[17px] leading-relaxed text-ink/85">
        <ArticleBody body={text.body} />
      </div>
      <aside className="mt-14 rounded-2xl bg-sand/70 p-6 sm:p-8">
        <p className="font-display text-xl font-semibold">{t("cta")}</p>
        <Link href="/#quote" className="mt-4 inline-block rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-accent">
          {tn("quote")}
        </Link>
      </aside>
    </article>
  );
}
