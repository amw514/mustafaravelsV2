import { defineRouting } from "next-intl/routing";

export const locales = ["en", "es", "ca", "ur", "ar"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  ca: "Català",
  ur: "اردو",
  ar: "العربية",
};

export const rtlLocales: Locale[] = ["ur", "ar"];
export const isRtl = (l: string) => rtlLocales.includes(l as Locale);

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed",
});
