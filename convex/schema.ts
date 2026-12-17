import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Per-language text. English is the source; other locales are optional and
// fall back to English when missing.
export const packageText = v.object({
  title: v.string(),
  summary: v.string(),
  features: v.array(v.string()),
});

export const offerText = v.object({
  title: v.string(),
  summary: v.string(),
});

export const category = v.union(
  v.literal("umrah"),
  v.literal("hajj"),
  v.literal("ziarat"),
  v.literal("tour"),
);

// Umrah/Ziarat are priced per person by room sharing.
export const roomType = v.union(
  v.literal("quad"),
  v.literal("triple"),
  v.literal("double"),
  v.literal("single"),
);

// Everything the trip request form can ask for; admins choose which show.
export const serviceKey = v.union(
  v.literal("umrah"),
  v.literal("hajj"),
  v.literal("ziarat"),
  v.literal("flights"),
  v.literal("hotel"),
  v.literal("visa"),
  v.literal("holiday"),
  v.literal("other"),
);

export const formConfig = v.object({
  services: v.array(serviceKey), // shown, in this order
  departureCities: v.array(v.string()), // options for "From"
  rooms: v.array(roomType),
  requireEmail: v.boolean(),
  maxTravellers: v.number(),
});

export const aboutSection = v.object({
  name: v.string(),
  role: v.string(),
  photo: v.string(),
  since: v.string(), // e.g. "January 2024"
  yearsExperience: v.number(),
  text: v.record(v.string(), v.string()), // locale -> paragraphs
});

export const quoteDefaults = v.object({
  validityDays: v.number(),
  depositPercent: v.number(),
  terms: v.string(), // shown at the bottom of every quote
});

export const quoteItemKind = v.union(
  v.literal("flight"),
  v.literal("hotel"),
  v.literal("package"),
  v.literal("visa"),
  v.literal("transfer"),
  v.literal("insurance"),
  v.literal("other"),
);

export const quoteStatus = v.union(
  v.literal("draft"),
  v.literal("sent"),
  v.literal("accepted"),
  v.literal("declined"),
);

export const inquiryStatus = v.union(
  v.literal("new"),
  v.literal("contacted"),
  v.literal("booked"),
  v.literal("closed"),
);

export default defineSchema({
  packages: defineTable({
    slug: v.string(),
    category,
    priceEur: v.number(), // "from" price shown on cards
    priceOptions: v.optional(v.array(v.object({ room: roomType, priceEur: v.number() }))),
    departures: v.optional(v.array(v.string())), // ISO dates, e.g. "2027-03-14"
    departureCity: v.optional(v.string()),
    nights: v.number(),
    image: v.string(),
    featured: v.boolean(),
    published: v.boolean(),
    order: v.number(),
    text: v.record(v.string(), packageText),
  })
    .index("by_slug", ["slug"])
    .index("by_published_order", ["published", "order"]),

  offers: defineTable({
    image: v.string(),
    priceEur: v.optional(v.number()),
    validUntil: v.optional(v.string()), // ISO date; hidden on the site after it
    service: v.string(), // pre-selects the request form
    published: v.boolean(),
    order: v.number(),
    text: v.record(v.string(), offerText),
  }).index("by_published_order", ["published", "order"]),

  destinations: defineTable({
    name: v.string(),
    country: v.string(),
    image: v.string(),
    published: v.boolean(),
    order: v.number(),
  }).index("by_published_order", ["published", "order"]),

  // Single row (key "site") with contact details editable from the admin.
  settings: defineTable({
    key: v.literal("site"),
    whatsapp: v.string(), // digits only, with country code
    email: v.string(),
    phones: v.array(v.string()),
    offices: v.array(v.object({ name: v.string(), address: v.string() })),
    hours: v.optional(v.string()),
    instagram: v.optional(v.string()),
    facebook: v.optional(v.string()),
    form: v.optional(formConfig),
    legal: v.optional(
      v.object({
        companyName: v.string(), // e.g. Mustafa Travels & Tours S.L.
        taxId: v.string(), // CIF / NIF
        registry: v.optional(v.string()), // Registro Mercantil details
        address: v.string(),
      }),
    ),
    google: v.optional(
      v.object({
        placeId: v.string(),
        mapsUrl: v.optional(v.string()), // share link from Google Maps
        rating: v.number(), // shown when the Places API key isn't set
        reviewCount: v.number(),
      }),
    ),
    about: v.optional(aboutSection),
    quotes: v.optional(quoteDefaults),
  }).index("by_key", ["key"]),

  reviews: defineTable({
    name: v.string(),
    text: v.string(),
    language: v.string(), // language the review is written in
    rating: v.number(), // 1–5
    trip: v.optional(v.string()), // e.g. "Umrah, March 2024"
    date: v.optional(v.string()), // YYYY-MM the review was posted
    reply: v.optional(v.string()), // the owner's public response
    translatedFrom: v.optional(v.string()), // e.g. "es" when the text is Google's translation
    source: v.union(v.literal("google"), v.literal("whatsapp"), v.literal("website"), v.literal("other")),
    featured: v.boolean(), // shown large
    published: v.boolean(),
    order: v.number(),
  }).index("by_published_order", ["published", "order"]),

  posts: defineTable({
    slug: v.string(),
    cover: v.string(),
    author: v.string(),
    date: v.string(), // YYYY-MM-DD shown on the post
    published: v.boolean(),
    // locale -> text; body uses light markdown (## headings, - lists, **bold**)
    text: v.record(v.string(), v.object({ title: v.string(), excerpt: v.string(), body: v.string() })),
  })
    .index("by_slug", ["slug"])
    .index("by_published_date", ["published", "date"]),

  quotes: defineTable({
    ref: v.string(), // Q-XXXX, shown to the customer
    token: v.string(), // unguessable id in the public link
    inquiryId: v.optional(v.id("inquiries")),
    status: quoteStatus,
    locale: v.string(), // language of the customer's quote page
    customer: v.object({ name: v.string(), phone: v.string(), email: v.optional(v.string()) }),
    title: v.string(),
    route: v.optional(v.string()),
    departDate: v.optional(v.string()),
    returnDate: v.optional(v.string()),
    adults: v.number(),
    children: v.number(),
    infants: v.number(),
    items: v.array(
      v.object({
        kind: quoteItemKind,
        title: v.string(),
        detail: v.optional(v.string()),
        qty: v.number(),
        unitPrice: v.number(), // EUR
      }),
    ),
    discount: v.optional(v.number()),
    included: v.array(v.string()),
    notes: v.optional(v.string()), // shown to the customer
    internalNotes: v.optional(v.string()), // admin only
    validUntil: v.string(),
    depositPercent: v.number(),
    viewedAt: v.optional(v.number()),
    sentAt: v.optional(v.number()),
  })
    .index("by_token", ["token"])
    .index("by_inquiry", ["inquiryId"]),

  inquiries: defineTable({
    ref: v.optional(v.string()), // short code shown to the customer, e.g. MT-4K7Q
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
    travelers: v.optional(v.number()), // legacy total
    from: v.optional(v.string()),
    to: v.optional(v.string()),
    departDate: v.optional(v.string()),
    returnDate: v.optional(v.string()),
    travelMonth: v.optional(v.string()),
    flexible: v.optional(v.boolean()),
    nationality: v.optional(v.string()),
    message: v.optional(v.string()),
    locale: v.string(),
    status: inquiryStatus,
    notes: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_ref", ["ref"]),
});
