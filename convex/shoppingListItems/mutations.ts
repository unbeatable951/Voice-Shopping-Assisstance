import { mutation } from "../_generated/server"
import { v } from "convex/values"

export const add = mutation({
  args: { 
    listId: v.id("shoppingLists"),
    label: v.string(),
    category: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("shoppingListItems", {
      listId: args.listId,
      label: args.label,
      completed: false,
      category: args.category,
      quantity: args.quantity,
      unit: args.unit,
    })
    return id
  },
})

export const addMany = mutation({
  args: {
    listId: v.id("shoppingLists"),
    items: v.array(
      v.union(
        v.string(),
        v.object({
          label: v.string(),
          category: v.optional(v.string()),
          quantity: v.optional(v.number()),
          unit: v.optional(v.string()),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const itemIds = await Promise.all(
      args.items.map((item) => {
        if (typeof item === "string") {
          return ctx.db.insert("shoppingListItems", {
            listId: args.listId,
            label: item,
            completed: false,
          });
        }
        return ctx.db.insert("shoppingListItems", {
          listId: args.listId,
          label: item.label,
          completed: false,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
        });
      })
    );
    return itemIds;
  },
});

export const update = mutation({
  args: {
    id: v.id("shoppingListItems"),
    label: v.optional(v.string()),
    completed: v.optional(v.boolean()),
    category: v.optional(v.string()),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: {
      label?: string;
      completed?: boolean;
      category?: string;
      quantity?: number;
      unit?: string;
    } = {}
    if (args.label !== undefined) updates.label = args.label
    if (args.completed !== undefined) updates.completed = args.completed
    if (args.category !== undefined) updates.category = args.category
    if (args.quantity !== undefined) updates.quantity = args.quantity
    if (args.unit !== undefined) updates.unit = args.unit
    await ctx.db.patch(args.id, updates)
  },
})

export const remove = mutation({
  args: { id: v.id("shoppingListItems") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id)
  },
})
