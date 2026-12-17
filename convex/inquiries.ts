import { v } from "convex/values";
import { mutation } from "./_generated/server";

const clip = (s: string | undefined, n: number) => {
  const t = s?.trim().slice(0, n);
  return t ? t : undefined;
};
const count = (n: number | undefined) =>
  n !== undefined && Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), 99) : undefined;

// Public: called by the website's trip request form.
export const submit = mutation({
  args: {
    ref: v.optional(v.string()),
    channel: v.optional(v.union(v.literal("whatsapp"), v.literal("email"), v.literal("form"))),
    name: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    service: v.string(),
    packageSlug: v.optional(v.string()),
    room: v.optional(v.string()),
    adults: v.optional(v.number()),
    children: v.optional(v.number()),
    infants: v.optional(v.number()),
    from: v.optional(v.string()),
    to: v.optional(v.string()),
    departDate: v.optional(v.string()),
    returnDate: v.optional(v.string()),
    travelMonth: v.optional(v.string()),
    flexible: v.optional(v.boolean()),
    nationality: v.optional(v.string()),
    message: v.optional(v.string()),
    locale: v.string(),
  },
  handler: async (ctx, a) => {
    const name = clip(a.name, 120);
    const phone = clip(a.phone, 40);
    if (!name || name.length < 2 || !phone || phone.replace(/\D/g, "").length < 6) {
      throw new Error("Please give a name and a valid phone number.");
    }
    const ref = clip(a.ref, 16);
    if (ref) {
      // The same request can be sent twice (WhatsApp, then email): keep one row.
      const dup = await ctx.db.query("inquiries").withIndex("by_ref", (q) => q.eq("ref", ref)).first();
      if (dup) return dup._id;
    }
    return await ctx.db.insert("inquiries", {
      ref,
      channel: a.channel,
      name,
      phone,
      email: clip(a.email, 200),
      service: clip(a.service, 40) ?? "other",
      packageSlug: clip(a.packageSlug, 80),
      room: clip(a.room, 20),
      adults: count(a.adults),
      children: count(a.children),
      infants: count(a.infants),
      from: clip(a.from, 80),
      to: clip(a.to, 80),
      departDate: clip(a.departDate, 10),
      returnDate: clip(a.returnDate, 10),
      travelMonth: clip(a.travelMonth, 7),
      flexible: a.flexible,
      nationality: clip(a.nationality, 60),
      message: clip(a.message, 2000),
      locale: clip(a.locale, 8) ?? "en",
      status: "new",
    });
  },
});
