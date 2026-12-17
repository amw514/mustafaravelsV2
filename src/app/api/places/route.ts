import { NextResponse, type NextRequest } from "next/server";
import type { Place } from "@/lib/flights";

// City/airport autocomplete for the flight search, via Travelpayouts (no key
// needed). Proxied so we can trim the payload and cache it at the edge.
export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get("term")?.trim().slice(0, 40) ?? "";
  const locale = req.nextUrl.searchParams.get("locale") === "es" ? "es" : "en";
  if (term.length < 2) return NextResponse.json([]);

  const url = new URL("https://autocomplete.travelpayouts.com/places2");
  url.searchParams.set("term", term);
  url.searchParams.set("locale", locale);
  url.searchParams.append("types[]", "city");
  url.searchParams.append("types[]", "airport");

  try {
    const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as {
      type: string;
      code: string;
      name: string;
      country_name: string;
      city_name?: string;
    }[];
    const places: Place[] = rows.slice(0, 8).map((r) => ({
      code: r.code,
      name: r.type === "airport" && r.city_name ? `${r.name} (${r.city_name})` : r.name,
      country: r.country_name,
      type: r.type === "airport" ? "airport" : "city",
    }));
    return NextResponse.json(places, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (e) {
    console.error("places autocomplete failed", e);
    return NextResponse.json([], { status: 502 });
  }
}
