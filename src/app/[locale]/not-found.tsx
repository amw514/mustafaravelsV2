import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="mx-auto max-w-7xl px-5 py-32 sm:px-8">
      <p className="tabular text-sm text-muted">404</p>
      <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-accent">
        {t("back")}
      </Link>
    </div>
  );
}
