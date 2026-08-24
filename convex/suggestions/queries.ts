import { query } from "../_generated/server";
import { v } from "convex/values";

export const getForList = query({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("suggestions")
      .withIndex("by_listId", (q) => q.eq("listId", args.listId))
      .order("desc")
      .take(10);
  },
});
