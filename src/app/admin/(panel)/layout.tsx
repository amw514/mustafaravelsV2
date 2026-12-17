import Link from "next/link";
import { LayoutGrid, Inbox, FileText, Package, Tag, MapPinned, UserRound, SlidersHorizontal, Newspaper, Star, Settings, ExternalLink, LogOut } from "lucide-react";
import { logout, requireAdmin } from "../actions";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/quotes", label: "Quotes", icon: FileText },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/offers", label: "Offers", icon: Tag },
  { href: "/admin/destinations", label: "Destinations", icon: MapPinned },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/about", label: "About section", icon: UserRound },
  { href: "/admin/form", label: "Request form & quotes", icon: SlidersHorizontal },
  { href: "/admin/settings", label: "Contact & settings", icon: Settings },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[220px_1fr]">
      <aside className="flex items-center gap-1 overflow-x-auto border-b border-line bg-card px-4 py-3 md:flex-col md:items-stretch md:border-b-0 md:border-e md:px-4 md:py-6">
        <div className="me-4 md:mb-6 md:me-0 md:px-3"><Logo /></div>
        {nav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink">
            <Icon size={16} /> {label}
          </Link>
        ))}
        <div className="ms-auto flex gap-1 md:ms-0 md:mt-auto md:flex-col">
          <a href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink">
            <ExternalLink size={16} /> <span className="hidden md:inline">View site</span>
          </a>
          <form action={logout}>
            <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink">
              <LogOut size={16} /> <span className="hidden md:inline">Sign out</span>
            </button>
          </form>
        </div>
      </aside>
      <main className="px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
