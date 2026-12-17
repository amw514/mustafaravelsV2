import { v } from "convex/values";
import { query } from "./_generated/server";

export const listPublished = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, { category }) => {
    const rows = await ctx.db
      .query("packages")
      .withIndex("by_published_order", (q) => q.eq("published", true))
      .collect();
    return category ? rows.filter((p) => p.category === category) : rows;
  },
});

export const bySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const p = await ctx.db
      .query("packages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    return p && p.published ? p : null;
  },
});
