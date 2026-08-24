import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const add = mutation({
  args: {
    listId: v.id("shoppingLists"),
    text: v.string(),
    type: v.union(
      v.literal("seasonal"),
      v.literal("related"),
      v.literal("substitute")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("suggestions", {
      listId: args.listId,
      text: args.text,
      type: args.type,
      createdAt: Date.now(),
    });
  },
});

export const clearForList = mutation({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("suggestions")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .collect();
    await Promise.all(existing.map((s) => ctx.db.delete(s._id)));
  },
});
