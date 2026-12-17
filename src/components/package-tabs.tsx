"use client";

import { useState, type ReactNode } from "react";

type Item = { category: string; node: ReactNode; key: string };

export function PackageTabs({
  items,
  tabs,
  empty,
  initial = "all",
}: {
  initial?: string;
  items: Item[];
  tabs: { value: string; label: string }[];
  empty: string;
}) {
  const [active, setActive] = useState(initial);
  const shown = active === "all" ? items : items.filter((i) => i.category === active);
  const available = tabs.filter(
    (t) => t.value === "all" || items.some((i) => i.category === t.value),
  );

  return (
    <>
      <div role="tablist" className="mb-10 flex flex-wrap gap-x-6 gap-y-2 border-b border-line">
        {available.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={active === t.value}
            onClick={() => setActive(t.value)}
            className={`-mb-px border-b-2 pb-3 text-[15px] transition-colors ${
              active === t.value
                ? "border-ink font-medium text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {shown.length ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <div key={i.key}>{i.node}</div>
          ))}
        </div>
      ) : (
        <p className="max-w-md py-10 text-muted">{empty}</p>
      )}
    </>
  );
}
