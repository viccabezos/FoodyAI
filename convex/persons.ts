import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireOwnedHousehold, requireOwnedPerson } from './auth';

export const add = mutation({
  args: {
    householdId: v.id("households"),
    name: v.string(),
    constraints: v.optional(v.string()),
    likes: v.optional(v.array(v.string())),
    dislikes: v.optional(v.array(v.string())),
    breakfast: v.optional(v.boolean()),
    lunch: v.optional(v.boolean()),
    dinner: v.optional(v.boolean()),
    snacks: v.optional(v.boolean()),
    goals: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

    const personId = await ctx.db.insert("persons", {
      householdId: args.householdId,
      name: args.name,
      constraints: args.constraints,
      preferences: {
        likes: args.likes || [],
        dislikes: args.dislikes || [],
      },
      mealsConfig: {
        breakfast: args.breakfast ?? true,
        lunch: args.lunch ?? true,
        dinner: args.dinner ?? true,
        snacks: args.snacks ?? true,
      },
      goals: args.goals,
      createdAt: Date.now(),
    });
    return personId;
  },
});

export const get = query({
  args: {
    id: v.id("persons"),
  },
  handler: async (ctx, args) => {
    return await requireOwnedPerson(ctx, args.id);
  },
});

export const getByHousehold = query({
  args: {
    householdId: v.id("households"),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

    return await ctx.db
      .query("persons")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .collect();
  },
});

export const update = mutation({
  args: {
    id: v.id("persons"),
    name: v.optional(v.string()),
    constraints: v.optional(v.string()),
    likes: v.optional(v.array(v.string())),
    dislikes: v.optional(v.array(v.string())),
    breakfast: v.optional(v.boolean()),
    lunch: v.optional(v.boolean()),
    dinner: v.optional(v.boolean()),
    snacks: v.optional(v.boolean()),
    goals: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const person = await requireOwnedPerson(ctx, args.id);

    const updates: Record<string, unknown> = {};
    
    if (args.name !== undefined) updates.name = args.name;
    if (args.constraints !== undefined) updates.constraints = args.constraints;
    if (args.goals !== undefined) updates.goals = args.goals;
    
    // Update preferences if likes or dislikes provided
    if (args.likes !== undefined || args.dislikes !== undefined) {
      updates.preferences = {
        likes: args.likes !== undefined ? args.likes : person.preferences.likes,
        dislikes: args.dislikes !== undefined ? args.dislikes : person.preferences.dislikes,
      };
    }
    
    // Update mealsConfig if any meal setting provided
    if (args.breakfast !== undefined || args.lunch !== undefined || 
        args.dinner !== undefined || args.snacks !== undefined) {
      updates.mealsConfig = {
        breakfast: args.breakfast !== undefined ? args.breakfast : person.mealsConfig.breakfast,
        lunch: args.lunch !== undefined ? args.lunch : person.mealsConfig.lunch,
        dinner: args.dinner !== undefined ? args.dinner : person.mealsConfig.dinner,
        snacks: args.snacks !== undefined ? args.snacks : person.mealsConfig.snacks,
      };
    }

    await ctx.db.patch(args.id, updates);
    return await ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: {
    id: v.id("persons"),
  },
  handler: async (ctx, args) => {
    await requireOwnedPerson(ctx, args.id);
    await ctx.db.delete(args.id);
    return { success: true };
  },
});
