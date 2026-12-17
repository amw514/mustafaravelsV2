"use client";

import { Moon, Sun } from "lucide-react";
import { MODE_KEY } from "@/lib/themes";

// Light / dark switch for the Night & Gold theme. The icon is chosen by CSS
// (.when-dark / .when-light) so it is right on first paint, before React.
export function ThemeToggle({ label }: { label: string }) {
  function toggle() {
    const root = document.documentElement;
    const dark = root.getAttribute("data-theme") !== "night";
    if (dark) root.setAttribute("data-theme", "night");
    else root.removeAttribute("data-theme");
    try {
      localStorage.setItem(MODE_KEY, dark ? "dark" : "light");
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full border border-line bg-card/80 text-ink/80 transition hover:border-ink hover:text-ink"
    >
      <Moon size={17} className="when-light" />
      <Sun size={17} className="when-dark text-gold" />
    </button>
  );
}
