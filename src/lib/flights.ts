// Travelpayouts / Aviasales helpers shared by client and server.

export type Place = { code: string; name: string; country: string; type: "city" | "airport" };

export const cabins = ["economy", "business"] as const;
export type Cabin = (typeof cabins)[number];

export type FlightSearch = {
  origin: string; // IATA city/airport code
  destination: string;
  depart: string; // YYYY-MM-DD
  return?: string; // YYYY-MM-DD, empty = one way
  adults: number;
  children: number;
  infants: number;
  cabin: Cabin;
};

const ddmm = (iso: string) => `${iso.slice(8, 10)}${iso.slice(5, 7)}`;

/**
 * Flight search results link, per Travelpayouts' format
 * (support.travelpayouts.com/hc/en-us/articles/5711895629714):
 *   ORIGIN DDMM DEST [DDMM-return] [class] adults [children [infants]]
 * e.g. BCN 15 Mar → LHE, back 20 Mar, business, 2 adults + 1 child:
 *   https://www.aviasales.com/search/BCN1503LHE2003c21?marker=XXXX
 * The marker credits bookings to the agency. With a White Label domain
 * the same code goes to https://<domain>/flights/<code>.
 */
export function aviasalesUrl(s: FlightSearch, marker: string, locale: string, whiteLabelHost?: string) {
  const pax = `${s.adults}${s.children || s.infants ? s.children : ""}${s.infants ? s.infants : ""}`;
  const code = `${s.origin}${ddmm(s.depart)}${s.destination}${s.return ? ddmm(s.return) : ""}${
    s.cabin === "business" ? "c" : ""
  }${pax}`;
  const params = new URLSearchParams({ currency: "eur", language: locale === "ca" ? "es" : locale });
  if (marker) params.set("marker", marker);
  return whiteLabelHost
    ? `https://${whiteLabelHost}/flights/${code}?${params}`
    : `https://www.aviasales.com/search/${code}?${params}`;
}

// Routes the agency's customers fly most; prices are filled in when a
// Travelpayouts token is configured.
export const popularRoutes = [
  { origin: "BCN", destination: "LHE", name: "Lahore" },
  { origin: "BCN", destination: "ISB", name: "Islamabad" },
  { origin: "BCN", destination: "KHI", name: "Karachi" },
  { origin: "BCN", destination: "JED", name: "Jeddah" },
  { origin: "BCN", destination: "IST", name: "Istanbul" },
  { origin: "BCN", destination: "DXB", name: "Dubai" },
] as const;
