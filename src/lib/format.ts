import type { Doc } from "../../convex/_generated/dataModel";

export type PackageDoc = Doc<"packages">;

// Text in the visitor's language, falling back to English. `lang`/`dir` say
// which language was actually used, so fallback English isn't laid out RTL.
export function packageText(p: PackageDoc, locale: string) {
  const lang = p.text[locale] ? locale : p.text.en ? "en" : Object.keys(p.text)[0];
  const dir: "rtl" | "ltr" = lang === "ur" || lang === "ar" ? "rtl" : "ltr";
  return { ...p.text[lang], lang, dir };
}

export function formatEur(amount: number, locale: string) {
  return new Intl.NumberFormat(locale === "ur" ? "ur-PK" : locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}
