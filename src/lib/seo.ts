import { routing } from "@/i18n/routing";

// hreflang links for a path, e.g. "/blog/x" → { en: "/blog/x", es: "/es/blog/x", … }
export function languageAlternates(path: string) {
  return {
    canonical: path,
    languages: Object.fromEntries(
      routing.locales.map((l) => [l, l === routing.defaultLocale ? path : `/${l}${path}`]),
    ),
  };
}
