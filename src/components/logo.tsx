// Brand mark: an airplane taking off above a gold horizon.
// Airplane glyph: Material Icons "flight" (Apache 2.0).
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="Mustafa Travels & Tours">
      <rect width="32" height="32" rx="8" fill="var(--logo-bg)" />
      <path d="M5 26.2C11.2 23 20.8 23 27 26.2" fill="none" stroke="var(--logo-line)" strokeWidth="1.8" strokeLinecap="round" />
      <g transform="translate(16.4 13.2) rotate(45) scale(0.82) translate(-11.5 -12)" fill="var(--logo-fg)">
        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-brand leading-none" dir="ltr">
        <span className="block text-[17px] font-semibold tracking-tight">Mustafa</span>
        <span className="block text-[11px] font-normal tracking-wide text-muted">Travels & Tours</span>
      </span>
    </span>
  );
}
