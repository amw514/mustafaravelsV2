import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatEur, packageText, type PackageDoc } from "@/lib/format";

export async function PackageCard({ pkg, locale, large }: { pkg: PackageDoc; locale: string; large?: boolean }) {
  const t = await getTranslations("packages");
  const text = packageText(pkg, locale);
  return (
    <Link href={`/packages/${pkg.slug}`} className="group block">
      <div className={`relative overflow-hidden rounded-xl bg-sand ${large ? "aspect-[4/3] lg:aspect-[16/11]" : "aspect-[4/3]"}`}>
        <Image
          src={pkg.image}
          alt={text.title}
          fill
          sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute start-3 top-3 rounded-md bg-paper/90 px-2 py-1 text-xs font-medium backdrop-blur">
          {t(pkg.category)} · {t("nights", { count: pkg.nights })}
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div lang={text.lang} dir={text.dir} className="min-w-0">
          <h3 className={`font-display font-semibold leading-tight tracking-tight ${large ? "text-2xl sm:text-3xl" : "text-xl"}`}>
            {text.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 max-w-prose text-sm leading-relaxed text-muted">{text.summary}</p>
        </div>
        <p className="shrink-0 text-end">
          <span className="block text-xs text-muted">{t("from")}</span>
          <span className="tabular block text-lg font-semibold tracking-tight">{formatEur(pkg.priceEur, locale)}</span>
        </p>
      </div>
    </Link>
  );
}
