import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  shoppingLists: defineTable({
    name: v.string(),
  }).searchIndex("by_name", {
    searchField: "name",
  }),

  shoppingListItems: defineTable({
    listId: v.id("shoppingLists"),
    label: v.string(),
    completed: v.boolean(),
    category: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
  })
    .searchIndex("by_label", {
      searchField: "label",
    })
    .index("by_listId", ["listId"]),

  suggestions: defineTable({
    listId: v.id("shoppingLists"),
    text: v.string(),
    type: v.union(
      v.literal("seasonal"),
      v.literal("related"),
      v.literal("substitute")
    ),
    createdAt: v.number(),
  }).index("by_listId", ["listId"]),
});
