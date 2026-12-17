import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { SiteSettings } from "@/lib/convex-server";
import { legalName, siteName, telLink } from "@/lib/site";
import { FacebookIcon, InstagramIcon } from "./icons";

export function Footer({ settings }: { settings: SiteSettings }) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <p className="font-display text-lg font-semibold">{siteName}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t("about")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/#packages" className="hover:text-ink">{nav("packages")}</Link>
          <Link href="/#offers" className="hover:text-ink">{nav("offers")}</Link>
          <Link href="/#about" className="hover:text-ink">{nav("about")}</Link>
          <Link href="/blog" className="hover:text-ink">{nav("blog")}</Link>
          <Link href="/#contact" className="hover:text-ink">{nav("contact")}</Link>
        </nav>
        <div className="text-sm text-muted" dir="ltr">
          <a href={`mailto:${settings.email}`} className="block hover:text-ink">{settings.email}</a>
          {settings.phones[0] && (
            <a href={telLink(settings.phones[0])} className="tabular mt-1 block hover:text-ink">{settings.phones[0]}</a>
          )}
          <div className="mt-4 flex gap-3 text-ink">
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="transition hover:text-accent">
                <InstagramIcon className="size-5" />
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="transition hover:text-accent">
                <FacebookIcon className="size-5" />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pb-8 text-xs text-muted sm:px-8">
        <p>© {new Date().getFullYear()} {legalName}. {t("rights")}</p>
        <nav className="flex gap-4">
          <Link href="/legal/notice" className="hover:text-ink">{t("legal")}</Link>
          <Link href="/legal/privacy" className="hover:text-ink">{t("privacy")}</Link>
          <Link href="/legal/cookies" className="hover:text-ink">{t("cookies")}</Link>
        </nav>
      </div>
    </footer>
  );
}
