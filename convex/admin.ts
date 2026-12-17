import { v } from "convex/values";
import { internalMutation, mutation, query, type MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import {
  aboutSection,
  category,
  formConfig,
  inquiryStatus,
  offerText,
  packageText,
  quoteDefaults,
  quoteItemKind,
  quoteStatus,
  roomType,
} from "./schema";
import {
  defaultGoogle,
  seedDestinations,
  seedOffers,
  seedPackages,
  seedPosts as seedPosts_,
  seedReviews,
  googleReviews,
  seedSettings,
} from "./seedData";

// Admin functions are only ever called from the Next.js server (server
// actions / server components), which passes ADMIN_SECRET. The browser
// never sees the secret. Set it with: npx convex env set ADMIN_SECRET <value>
function assertAdmin(secret: string) {
  const expected = process.env.ADMIN_SECRET;
  if (!expected || secret !== expected) throw new Error("Unauthorized");
}
const secret = v.string();

// ---------- overview ----------

export const stats = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    const [inquiries, packages, offers, quotes, settings] = await Promise.all([
      ctx.db.query("inquiries").collect(),
      ctx.db.query("packages").collect(),
      ctx.db.query("offers").collect(),
      ctx.db.query("quotes").collect(),
      ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique(),
    ]);
    const count = (s: string) => inquiries.filter((i) => i.status === s).length;
    const newest = (x: { _creationTime: number }, y: { _creationTime: number }) => y._creationTime - x._creationTime;
    return {
      newInquiries: count("new"),
      contacted: count("contacted"),
      booked: count("booked"),
      totalInquiries: inquiries.length,
      packages: packages.length,
      published: packages.filter((p) => p.published).length,
      offers: offers.filter((o) => o.published).length,
      quotesWaiting: quotes.filter((q) => q.status === "sent").length,
      quotesAccepted: quotes.filter((q) => q.status === "accepted").length,
      needsReply: inquiries.filter((i) => i.status === "new").sort(newest).slice(0, 6),
      waitingQuotes: quotes
        .filter((q) => q.status === "sent")
        .sort(newest)
        .slice(0, 6)
        .map((q) => ({ _id: q._id, ref: q.ref, title: q.title, customer: q.customer.name, validUntil: q.validUntil, viewedAt: q.viewedAt })),
      setup: {
        taxId: !!settings?.legal?.taxId,
        aboutPhoto: !!settings?.about?.photo,
        hasPackagesPrices: packages.some((p) => (p.priceOptions ?? []).length > 0),
      },
    };
  },
});

// ---------- inquiries ----------

export const listInquiries = query({
  args: { secret, status: v.optional(v.string()) },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    const rows = await ctx.db.query("inquiries").order("desc").take(500);
    return a.status ? rows.filter((r) => r.status === a.status) : rows;
  },
});

export const updateInquiry = mutation({
  args: { secret, id: v.id("inquiries"), status: v.optional(inquiryStatus), notes: v.optional(v.string()) },
  handler: async (ctx, { secret, id, ...patch }) => {
    assertAdmin(secret);
    await ctx.db.patch(id, patch);
  },
});

export const deleteInquiry = mutation({
  args: { secret, id: v.id("inquiries") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// ---------- packages ----------

export const listPackages = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return (await ctx.db.query("packages").collect()).sort((x, y) => x.order - y.order);
  },
});

export const getPackage = query({
  args: { secret, id: v.id("packages") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.get(a.id);
  },
});

export const savePackage = mutation({
  args: {
    secret,
    id: v.optional(v.id("packages")),
    slug: v.string(),
    category,
    priceEur: v.number(),
    priceOptions: v.optional(v.array(v.object({ room: roomType, priceEur: v.number() }))),
    departures: v.optional(v.array(v.string())),
    departureCity: v.optional(v.string()),
    nights: v.number(),
    image: v.string(),
    featured: v.boolean(),
    published: v.boolean(),
    order: v.number(),
    text: v.record(v.string(), packageText),
  },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (!data.slug) throw new Error("Slug is required.");
    const clash = await ctx.db
      .query("packages")
      .withIndex("by_slug", (q) => q.eq("slug", data.slug))
      .unique();
    if (clash && clash._id !== id) throw new Error("That slug is already used.");
    if (id) {
      await ctx.db.replace(id, data);
      return id;
    }
    return await ctx.db.insert("packages", data);
  },
});

export const deletePackage = mutation({
  args: { secret, id: v.id("packages") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// ---------- offers ----------

export const listOffers = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return (await ctx.db.query("offers").collect()).sort((x, y) => x.order - y.order);
  },
});

export const saveOffer = mutation({
  args: {
    secret,
    id: v.optional(v.id("offers")),
    image: v.string(),
    priceEur: v.optional(v.number()),
    validUntil: v.optional(v.string()),
    service: v.string(),
    published: v.boolean(),
    order: v.number(),
    text: v.record(v.string(), offerText),
  },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (id) {
      await ctx.db.replace(id, data);
      return id;
    }
    return await ctx.db.insert("offers", data);
  },
});

export const deleteOffer = mutation({
  args: { secret, id: v.id("offers") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// ---------- destinations ----------

export const listDestinations = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return (await ctx.db.query("destinations").collect()).sort((x, y) => x.order - y.order);
  },
});

export const saveDestination = mutation({
  args: {
    secret,
    id: v.optional(v.id("destinations")),
    name: v.string(),
    country: v.string(),
    image: v.string(),
    published: v.boolean(),
    order: v.number(),
  },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (id) {
      await ctx.db.replace(id, data);
      return id;
    }
    return await ctx.db.insert("destinations", data);
  },
});

export const deleteDestination = mutation({
  args: { secret, id: v.id("destinations") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// ---------- settings ----------

export const getSettings = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique();
  },
});

export const saveSettings = mutation({
  args: {
    secret,
    whatsapp: v.string(),
    email: v.string(),
    phones: v.array(v.string()),
    offices: v.array(v.object({ name: v.string(), address: v.string() })),
    hours: v.optional(v.string()),
    instagram: v.optional(v.string()),
    facebook: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...data }) => {
    assertAdmin(secret);
    const whatsapp = data.whatsapp.replace(/\D/g, "");
    if (whatsapp.length < 8) throw new Error("WhatsApp number needs the country code, e.g. 34611473217.");
    await patchSettings(ctx, { ...data, whatsapp });
  },
});

// Settings is one row; each admin page saves only its own fields.
async function patchSettings(ctx: MutationCtx, patch: Partial<Doc<"settings">>) {
  const existing = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique();
  if (existing) await ctx.db.patch(existing._id, patch);
  else await ctx.db.insert("settings", { key: "site", ...seedSettings, ...patch });
}

export const saveFormConfig = mutation({
  args: { secret, form: formConfig },
  handler: async (ctx, { secret, form }) => {
    assertAdmin(secret);
    if (form.services.length === 0) throw new Error("Keep at least one service.");
    await patchSettings(ctx, { form });
  },
});

export const saveAbout = mutation({
  args: { secret, about: aboutSection },
  handler: async (ctx, { secret, about }) => {
    assertAdmin(secret);
    await patchSettings(ctx, { about });
  },
});

export const saveLegal = mutation({
  args: {
    secret,
    legal: v.object({ companyName: v.string(), taxId: v.string(), registry: v.optional(v.string()), address: v.string() }),
  },
  handler: async (ctx, { secret, legal }) => {
    assertAdmin(secret);
    await patchSettings(ctx, { legal });
  },
});

export const saveQuoteDefaults = mutation({
  args: { secret, quotes: quoteDefaults },
  handler: async (ctx, { secret, quotes }) => {
    assertAdmin(secret);
    await patchSettings(ctx, { quotes });
  },
});

// ---------- quotes ----------

export const listQuotes = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.query("quotes").order("desc").take(300);
  },
});

export const getQuote = query({
  args: { secret, id: v.id("quotes") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.get(a.id);
  },
});

export const getInquiry = query({
  args: { secret, id: v.id("inquiries") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.get(a.id);
  },
});

const quoteFields = {
  inquiryId: v.optional(v.id("inquiries")),
  locale: v.string(),
  customer: v.object({ name: v.string(), phone: v.string(), email: v.optional(v.string()) }),
  title: v.string(),
  route: v.optional(v.string()),
  departDate: v.optional(v.string()),
  returnDate: v.optional(v.string()),
  adults: v.number(),
  children: v.number(),
  infants: v.number(),
  items: v.array(
    v.object({ kind: quoteItemKind, title: v.string(), detail: v.optional(v.string()), qty: v.number(), unitPrice: v.number() }),
  ),
  discount: v.optional(v.number()),
  included: v.array(v.string()),
  notes: v.optional(v.string()),
  internalNotes: v.optional(v.string()),
  validUntil: v.string(),
  depositPercent: v.number(),
};

const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function randomString(alphabet: string, n: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const saveQuote = mutation({
  args: { secret, id: v.optional(v.id("quotes")), ...quoteFields },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (!data.customer.name.trim()) throw new Error("Customer name is required.");
    if (data.items.length === 0) throw new Error("Add at least one line to the quote.");
    if (data.items.some((i) => !(i.qty > 0) || !(i.unitPrice >= 0))) throw new Error("Each line needs a quantity and a price.");
    if (id) {
      const existing = await ctx.db.get(id);
      if (!existing) throw new Error("Quote not found.");
      await ctx.db.patch(id, data);
      return id;
    }
    const newId = await ctx.db.insert("quotes", {
      ...data,
      ref: "Q-" + randomString(REF_ALPHABET, 5),
      token: randomString("abcdefghijkmnopqrstuvwxyz23456789", 22),
      status: "draft",
    });
    // Linking a quote to its inquiry moves the lead along.
    if (data.inquiryId) {
      const inq = await ctx.db.get(data.inquiryId);
      if (inq?.status === "new") await ctx.db.patch(data.inquiryId, { status: "contacted" });
    }
    return newId;
  },
});

export const setQuoteStatus = mutation({
  args: { secret, id: v.id("quotes"), status: quoteStatus },
  handler: async (ctx, { secret, id, status }) => {
    assertAdmin(secret);
    const q = await ctx.db.get(id);
    if (!q) throw new Error("Quote not found.");
    await ctx.db.patch(id, { status, sentAt: status === "sent" ? (q.sentAt ?? Date.now()) : q.sentAt });
    if (status === "accepted" && q.inquiryId) await ctx.db.patch(q.inquiryId, { status: "booked" });
  },
});

export const deleteQuote = mutation({
  args: { secret, id: v.id("quotes") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// ---------- image uploads (Convex file storage) ----------

export const generateUploadUrl = mutation({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.storage.generateUploadUrl();
  },
});

export const fileUrl = mutation({
  args: { secret, storageId: v.id("_storage") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.storage.getUrl(a.storageId);
  },
});

// ---------- seeding ----------

async function insertSeed(ctx: MutationCtx) {
  let order = 0;
  for (const p of seedPackages) {
    await ctx.db.insert("packages", {
      slug: p.slug,
      category: p.category,
      priceEur: p.priceEur,
      nights: p.nights,
      image: p.image,
      featured: p.featured,
      departureCity: "Barcelona",
      published: true,
      order: order++,
      text: { en: { title: p.title, summary: p.summary, features: p.features } },
    });
  }
  order = 0;
  for (const o of seedOffers) {
    await ctx.db.insert("offers", {
      image: o.image,
      service: o.service,
      published: o.published,
      order: order++,
      text: { en: { title: o.title, summary: o.summary } },
    });
  }
  order = 0;
  for (const d of seedDestinations) {
    await ctx.db.insert("destinations", { ...d, published: true, order: order++ });
  }
  if (!(await ctx.db.query("settings").first())) {
    await ctx.db.insert("settings", { key: "site", ...seedSettings });
  }
}

// Loads the original site's content if the catalogue is empty.
export const seed = mutation({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    if (await ctx.db.query("packages").first()) return { inserted: false };
    await insertSeed(ctx);
    return { inserted: true };
  },
});

// Development only, from the CLI: `npx convex run admin:resetCatalogue`.
// Internal functions can't be called from the browser or the Next.js app.
// Keeps inquiries and settings; replaces packages, offers and destinations.
export const resetCatalogue = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const t of ["packages", "offers", "destinations"] as const) {
      for (const row of await ctx.db.query(t).collect()) await ctx.db.delete(row._id);
    }
    await insertSeed(ctx);
    return { ok: true };
  },
});

// ---------- blog ----------

const postText = v.object({ title: v.string(), excerpt: v.string(), body: v.string() });

export const listPosts = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return (await ctx.db.query("posts").collect()).sort((x, y) => y.date.localeCompare(x.date));
  },
});

export const getPost = query({
  args: { secret, id: v.id("posts") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return await ctx.db.get(a.id);
  },
});

export const savePost = mutation({
  args: {
    secret,
    id: v.optional(v.id("posts")),
    slug: v.string(),
    cover: v.string(),
    author: v.string(),
    date: v.string(),
    published: v.boolean(),
    text: v.record(v.string(), postText),
  },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug)) throw new Error("Slug: lowercase letters, numbers and dashes only.");
    if (!data.text.en?.title) throw new Error("English title is required.");
    const clash = await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", data.slug)).unique();
    if (clash && clash._id !== id) throw new Error("That slug is already used.");
    if (id) {
      await ctx.db.replace(id, data);
      return id;
    }
    return await ctx.db.insert("posts", data);
  },
});

export const deletePost = mutation({
  args: { secret, id: v.id("posts") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

// Dev helper from the CLI: `npx convex run admin:seedPosts`
export const seedPosts = internalMutation({
  args: {},
  handler: async (ctx) => {
    if (await ctx.db.query("posts").first()) return { inserted: 0 };
    for (const p of seedPosts_) await ctx.db.insert("posts", p);
    return { inserted: seedPosts_.length };
  },
});

// ---------- reviews ----------

const reviewSource = v.union(v.literal("google"), v.literal("whatsapp"), v.literal("website"), v.literal("other"));

export const listReviews = query({
  args: { secret },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    return (await ctx.db.query("reviews").collect()).sort((x, y) => x.order - y.order);
  },
});

export const saveReview = mutation({
  args: {
    secret,
    id: v.optional(v.id("reviews")),
    name: v.string(),
    text: v.string(),
    language: v.string(),
    rating: v.number(),
    trip: v.optional(v.string()),
    date: v.optional(v.string()),
    reply: v.optional(v.string()),
    translatedFrom: v.optional(v.string()),
    source: reviewSource,
    featured: v.boolean(),
    published: v.boolean(),
    order: v.number(),
  },
  handler: async (ctx, { secret, id, ...data }) => {
    assertAdmin(secret);
    if (!data.name.trim() || !data.text.trim()) throw new Error("Name and review text are required.");
    const row = { ...data, rating: Math.min(Math.max(Math.round(data.rating), 1), 5) };
    if (id) {
      await ctx.db.replace(id, row);
      return id;
    }
    return await ctx.db.insert("reviews", row);
  },
});

export const deleteReview = mutation({
  args: { secret, id: v.id("reviews") },
  handler: async (ctx, a) => {
    assertAdmin(a.secret);
    await ctx.db.delete(a.id);
  },
});

export const saveGoogle = mutation({
  args: {
    secret,
    google: v.object({ placeId: v.string(), mapsUrl: v.optional(v.string()), rating: v.number(), reviewCount: v.number() }),
  },
  handler: async (ctx, { secret, google }) => {
    assertAdmin(secret);
    await patchSettings(ctx, { google });
  },
});

// Dev helper: `npx convex run admin:importOldTestimonials` (as unpublished drafts).
export const importOldTestimonials = internalMutation({
  args: {},
  handler: async (ctx) => {
    if (await ctx.db.query("reviews").first()) return { inserted: 0 };
    let order = 0;
    for (const r of seedReviews) {
      await ctx.db.insert("reviews", {
        ...r,
        language: "en",
        rating: 5,
        source: "website",
        featured: false,
        published: false,
        order: order++,
      });
    }
    return { inserted: seedReviews.length };
  },
});

// One-off: apply the address and hours from the Google listing.
export const applyListingDetails = internalMutation({
  args: {},
  handler: async (ctx) => {
    const s = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique();
    if (!s) return;
    const offices = s.offices.map((o) =>
      /badal/i.test(o.address) ? { ...o, address: seedSettings.offices[0].address } : o,
    );
    await ctx.db.patch(s._id, { offices, hours: s.hours ?? seedSettings.hours, google: s.google ?? defaultGoogle });
  },
});

// Adds the Google reviews the owner provided (skips any already present).
export const importGoogleReviews = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("reviews").collect();
    let inserted = 0;
    for (const [i, r] of googleReviews.entries()) {
      if (existing.some((e) => e.source === "google" && e.name === r.name)) continue;
      await ctx.db.insert("reviews", { ...r, source: "google", featured: false, published: true, order: i });
      inserted++;
    }
    const s = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique();
    if (s) await ctx.db.patch(s._id, { google: { ...(s.google ?? defaultGoogle), mapsUrl: defaultGoogle.mapsUrl } });
    return { inserted };
  },
});
