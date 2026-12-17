"use client";

import { useState, useTransition } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { markQuoteSent } from "../../../actions";

export function SendPanel({ id, link, whatsappUrl, status }: { id: string; link: string; whatsappUrl: string; status: string }) {
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          // Open first (inside the click) so the browser allows it.
          window.open(whatsappUrl, "_blank", "noopener");
          if (status === "draft") start(() => markQuoteSent(id));
        }}
        className="inline-flex items-center gap-2 rounded-lg bg-whatsapp px-4 py-2.5 text-sm font-medium text-white hover:brightness-95"
      >
        <WhatsAppIcon className="size-4" /> Send on WhatsApp
      </button>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          if (status === "draft") start(() => markQuoteSent(id));
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2.5 text-sm hover:border-ink"
      >
        {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy link"}
      </button>
      {status !== "draft" && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted underline underline-offset-4 hover:text-ink">
          <ExternalLink size={14} /> Open customer view
        </a>
      )}
    </div>
  );
}
