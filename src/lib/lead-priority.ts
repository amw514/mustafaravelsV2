import type { Doc } from "../../convex/_generated/dataModel";

export type Inquiry = Doc<"inquiries">;

/**
 * Decides the order of the admin inbox: higher score = shown first.
 * Only "new" and "contacted" inquiries are ranked; booked/closed go last.
 *
 * Signals available on an inquiry:
 *   service      "umrah" | "hajj" | "ziarat" | "flights" | "hotels" | "bus" | "holiday" | "other"
 *   travelers    number of people (may be undefined)
 *   travelMonth  "YYYY-MM" the customer wants to travel (may be undefined)
 *   packageSlug  set when they asked from a specific package page
 *   _creationTime  ms timestamp the request arrived
 *
 * TODO(owner): decide what makes a lead urgent for the agency.
 * The default below is just "newest first".
 */
export function leadPriority(inquiry: Inquiry, now: number = Date.now()): number {
  if (inquiry.status === "booked" || inquiry.status === "closed") return -Infinity;
  void now;
  return inquiry._creationTime;
}

export function sortByPriority(rows: Inquiry[]): Inquiry[] {
  const now = Date.now();
  return [...rows].sort((a, b) => {
    const pa = leadPriority(a, now);
    const pb = leadPriority(b, now);
    // Avoid NaN from (-Infinity) - (-Infinity); tie-break newest first.
    return pa === pb ? b._creationTime - a._creationTime : pb > pa ? 1 : -1;
  });
}
