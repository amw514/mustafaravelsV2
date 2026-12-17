import { v } from "convex/values";
import { query } from "./_generated/server";

export const listPublished = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const today = new Date().toISOString().slice(0, 10);
    const rows = await ctx.db
      .query("posts")
      .withIndex("by_published_date", (q) => q.eq("published", true).lte("date", today))
      .order("desc")
      .take(limit ?? 50);
    // The list only needs titles and excerpts.
    return rows.map(({ text, ...p }) => ({
      ...p,
      text: Object.fromEntries(Object.entries(text).map(([l, x]) => [l, { title: x.title, excerpt: x.excerpt }])),
    }));
  },
});

export const bySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const p = await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", slug)).unique();
    const today = new Date().toISOString().slice(0, 10);
    return p && p.published && p.date <= today ? p : null;
  },
});
