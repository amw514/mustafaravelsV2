"use server";

import { z } from "zod";
import { api, convexConfigured, fetchMutation } from "@/lib/convex-server";
import { roomTypes, services } from "@/lib/trip-request";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const count = z.number().int().min(0).max(99);

const schema = z.object({
  ref: z.string().regex(/^MT-[A-Z0-9]{4}$/),
  channel: z.enum(["whatsapp", "email"]),
  service: z.enum(services),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40),
  email: z.email().max(200).optional(),
  adults: count.min(1),
  children: count,
  infants: count,
  packageSlug: z.string().max(80).optional(),
  room: z.enum(roomTypes).optional(),
  from: z.string().max(80).optional(),
  to: z.string().max(80).optional(),
  departDate: isoDate.optional(),
  returnDate: isoDate.optional(),
  travelMonth: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  flexible: z.boolean().optional(),
  nationality: z.string().max(60).optional(),
  message: z.string().max(2000).optional(),
  locale: z.string().max(8),
});

export type SaveTripInput = z.input<typeof schema>;

// The customer's message goes to WhatsApp/email from their own device; this
// keeps a copy as a lead in the admin inbox. Failing here must not block them.
export async function saveTripRequest(input: SaveTripInput): Promise<{ ok: boolean }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success || !convexConfigured) return { ok: false };
  try {
    await fetchMutation(api.inquiries.submit, parsed.data);
    return { ok: true };
  } catch (e) {
    console.error("saveTripRequest failed", e);
    return { ok: false };
  }
}

export async function markQuoteViewed(token: string) {
  if (!convexConfigured || !/^[a-z0-9]{16,40}$/.test(token)) return;
  try {
    await fetchMutation(api.quotes.markViewed, { token });
  } catch (e) {
    console.error("markQuoteViewed failed", e);
  }
}
