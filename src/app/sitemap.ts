import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { api, convexConfigured, fetchQuery } from "@/lib/convex-server";
import { siteUrl } from "@/lib/quote";
import { legalDocs } from "@/content/legal";

export const revalidate = 3600;

// Every public page in every language, with hreflang alternates.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const href = (locale: string, path: string) =>
    `${base}${locale === routing.defaultLocale ? "" : `/${locale}`}${path === "/" && locale !== routing.defaultLocale ? "" : path}`;
  const entry = (path: string, lastModified?: string, priority = 0.6): MetadataRoute.Sitemap[number] => ({
    url: href(routing.defaultLocale, path),
    lastModified: lastModified ?? new Date().toISOString().slice(0, 10),
    priority,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, href(l, path)])) },
  });

  const [packages, posts] = convexConfigured
    ? await Promise.all([
        fetchQuery(api.packages.listPublished, {}).catch(() => []),
        fetchQuery(api.posts.listPublished, {}).catch(() => []),
      ])
    : [[], []];

  return [
    entry("/", undefined, 1),
    entry("/blog", undefined, 0.7),
    ...packages.map((p) => entry(`/packages/${p.slug}`, undefined, 0.8)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.date, 0.6)),
    ...legalDocs.map((d) => entry(`/legal/${d}`, undefined, 0.2)),
  ];
}
