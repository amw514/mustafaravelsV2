import "server-only";
import { popularRoutes } from "./flights";

export type RouteFare = {
  origin: string;
  destination: string;
  name: string;
  price: number; // EUR
  departDate: string;
  transfers: number;
};

/**
 * Cheapest fares Aviasales users found recently (cached data, 2–7 days old)
 * for the popular routes. Returns [] without TRAVELPAYOUTS_TOKEN so the
 * section simply doesn't render. Cached for 6 hours.
 */
export async function getPopularFares(): Promise<RouteFare[]> {
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  if (!token) return [];

  const results = await Promise.all(
    popularRoutes.map(async (r): Promise<RouteFare | null> => {
      const url = new URL("https://api.travelpayouts.com/aviasales/v3/prices_for_dates");
      url.search = new URLSearchParams({
        origin: r.origin,
        destination: r.destination,
        currency: "eur",
        one_way: "true",
        sorting: "price",
        limit: "1",
      }).toString();
      try {
        const res = await fetch(url, {
          headers: { "X-Access-Token": token },
          next: { revalidate: 60 * 60 * 6 },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return null;
        const body = (await res.json()) as {
          success: boolean;
          data?: { price?: number; value?: number; departure_at?: string; depart_date?: string; transfers?: number; number_of_changes?: number }[];
        };
        const f = body.data?.[0];
        const price = f?.price ?? f?.value;
        if (!body.success || !f || !price) return null;
        return {
          origin: r.origin,
          destination: r.destination,
          name: r.name,
          price: Math.round(price),
          departDate: (f.departure_at ?? f.depart_date ?? "").slice(0, 10),
          transfers: f.transfers ?? f.number_of_changes ?? 0,
        };
      } catch {
        return null;
      }
    }),
  );
  return results.filter((r): r is RouteFare => r !== null);
}
