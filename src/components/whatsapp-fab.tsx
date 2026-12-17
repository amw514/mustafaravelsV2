import { useTranslations } from "next-intl";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

export function WhatsAppFab({ number }: { number: string }) {
  const t = useTranslations("whatsapp");
  return (
    <a
      href={whatsappLink(number, t("general"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-5 end-5 z-40 print:hidden grid size-14 place-items-center rounded-2xl bg-whatsapp text-white shadow-soft transition hover:-translate-y-0.5 active:scale-95"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
