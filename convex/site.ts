import { query } from "./_generated/server";
import { defaultAbout, defaultForm, defaultGoogle, defaultLegal } from "./seedData";

// Everything the public layout needs besides packages, in one round trip.
export const get = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().slice(0, 10);
    const [settings, offers, destinations, reviews] = await Promise.all([
      ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).unique(),
      ctx.db.query("offers").withIndex("by_published_order", (q) => q.eq("published", true)).collect(),
      ctx.db.query("destinations").withIndex("by_published_order", (q) => q.eq("published", true)).collect(),
      ctx.db.query("reviews").withIndex("by_published_order", (q) => q.eq("published", true)).collect(),
    ]);
    return {
      settings,
      form: settings?.form ?? defaultForm,
      about: settings?.about ?? defaultAbout,
      google: settings?.google ?? defaultGoogle,
      legal: settings?.legal ?? defaultLegal,
      reviews,
      offers: offers.filter((o) => !o.validUntil || o.validUntil >= today),
      destinations,
    };
  },
});
