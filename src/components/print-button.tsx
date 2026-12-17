"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg px-4 py-3 font-medium text-muted hover:text-ink">
      <Printer size={17} /> {label}
    </button>
  );
}
