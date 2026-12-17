import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { defaultQuotes } from "./seedData";

// Public: the customer's quote page. The token is a 22-character random
// string, so quotes can't be guessed or listed. Internal notes never leave.
export const byToken = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    if (token.length < 16) return null;
    const q = await ctx.db.query("quotes").withIndex("by_token", (x) => x.eq("token", token)).unique();
    if (!q || q.status === "draft") return null;
    const settings = await ctx.db.query("settings").withIndex("by_key", (x) => x.eq("key", "site")).unique();
    const { internalNotes: _internal, inquiryId: _inq, token: _tok, ...visible } = q;
    void _internal; void _inq; void _tok;
    return { ...visible, terms: settings?.quotes?.terms ?? defaultQuotes.terms };
  },
});

export const markViewed = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const q = await ctx.db.query("quotes").withIndex("by_token", (x) => x.eq("token", token)).unique();
    if (q && !q.viewedAt && q.status !== "draft") await ctx.db.patch(q._id, { viewedAt: Date.now() });
  },
});
