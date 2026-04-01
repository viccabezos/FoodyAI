import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Mock user ID for Milestone 1 (no auth yet)
const MOCK_USER_ID = "mock-user-001";

export const create = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const householdId = await ctx.db.insert("households", {
      name: args.name,
      ownerId: MOCK_USER_ID,
      createdAt: Date.now(),
    });
    return householdId;
  },
});

export const get = query({
  args: {
    id: v.id("households"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getMyHousehold = query({
  handler: async (ctx) => {
    const household = await ctx.db
      .query("households")
      .withIndex("by_owner", (q) => q.eq("ownerId", MOCK_USER_ID))
      .first();
    return household;
  },
});

export const update = mutation({
  args: {
    id: v.id("households"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const household = await ctx.db.get(args.id);
    if (!household || household.ownerId !== MOCK_USER_ID) {
      throw new Error("Household not found or access denied");
    }
    await ctx.db.patch(args.id, { name: args.name });
    return await ctx.db.get(args.id);
  },
});
