import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";
import { LogoMark } from "./logo";

type About = {
  name: string;
  role: string;
  photo: string;
  since: string;
  yearsExperience: number;
  text: Record<string, string>;
};

export async function AboutSection({
  about,
  locale,
  offices,
  whatsapp,
}: {
  about: About;
  locale: string;
  offices: number;
  whatsapp: string;
}) {
  const t = await getTranslations();
  const body = about.text[locale] || about.text.en || "";
  const bodyDir = about.text[locale] ? undefined : "ltr";
  const facts = [
    { label: t("about.since"), value: about.since },
    { label: t("about.years"), value: `${about.yearsExperience}+` },
    { label: t("about.offices"), value: String(offices) },
    { label: t("about.languages"), value: t("about.languagesValue") },
  ];

  return (
    <section id="about" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <figure className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
            {about.photo ? (
              <Image src={about.photo} alt={about.name} fill sizes="(min-width: 1024px) 35vw, 100vw" className="object-cover" />
            ) : (
              <div className="grid size-full place-items-center bg-accent">
                <LogoMark className="size-28 opacity-90" />
              </div>
            )}
          </div>
          <figcaption className="mt-4" dir="ltr">
            <p className="font-display text-lg font-semibold">{about.name}</p>
            <p className="text-sm text-muted">{about.role}, Mustafa Travels & Tours</p>
          </figcaption>
        </figure>

        <div>
          <p className="text-sm font-medium text-accent">{t("about.title")}</p>
          <h2 className="font-display mt-2 max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {t("about.heading")}
          </h2>
          <div dir={bodyDir} className="mt-6 max-w-2xl space-y-4 text-[17px] leading-relaxed text-muted">
            {body.split(/\n\s*\n/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-paper p-4">
                <dt className="text-xs text-muted">{f.label}</dt>
                <dd className="tabular mt-1 font-display text-lg font-semibold leading-snug">{f.value}</dd>
              </div>
            ))}
          </dl>

          <a
            href={whatsappLink(whatsapp, t("whatsapp.general"))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-whatsapp px-5 py-3 font-medium text-white transition hover:brightness-95 active:scale-[0.98]"
          >
            <WhatsAppIcon className="size-5" /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
