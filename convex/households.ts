import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import {
  getMyHousehold as getMyHouseholdForUser,
  requireAuthenticatedUserId,
  requireOwnedHousehold,
} from './auth';

export const create = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const ownerId = await requireAuthenticatedUserId(ctx);
    const existingHousehold = await ctx.db
      .query('households')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId))
      .first();
    if (existingHousehold) {
      throw new Error('You already have a household. Update it instead of creating a new one.');
    }

    const householdId = await ctx.db.insert("households", {
      name: args.name,
      ownerId,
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
    return await requireOwnedHousehold(ctx, args.id);
  },
});

export const getMyHousehold = query({
  handler: async (ctx) => {
    return await getMyHouseholdForUser(ctx);
  },
});

export const update = mutation({
  args: {
    id: v.id("households"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.id);
    await ctx.db.patch(args.id, { name: args.name });
    return await ctx.db.get(args.id);
  },
});

export const resetMyData = mutation({
  handler: async (ctx) => {
    const household = await getMyHouseholdForUser(ctx);
    if (!household) {
      return { success: true, cleared: false };
    }

    const persons = await ctx.db
      .query('persons')
      .withIndex('by_household', (q) => q.eq('householdId', household._id))
      .collect();
    const mealPlans = await ctx.db
      .query('mealPlans')
      .withIndex('by_household', (q) => q.eq('householdId', household._id))
      .collect();
    const shoppingLists = await ctx.db
      .query('shoppingLists')
      .withIndex('by_household', (q) => q.eq('householdId', household._id))
      .collect();
    const feedbackRecords = await ctx.db
      .query('feedbackRecords')
      .withIndex('by_household', (q) => q.eq('householdId', household._id))
      .collect();

    for (const person of persons) {
      await ctx.db.delete(person._id);
    }
    for (const mealPlan of mealPlans) {
      await ctx.db.delete(mealPlan._id);
    }
    for (const shoppingList of shoppingLists) {
      await ctx.db.delete(shoppingList._id);
    }
    for (const record of feedbackRecords) {
      await ctx.db.delete(record._id);
    }
    await ctx.db.delete(household._id);

    return {
      success: true,
      cleared: true,
      counts: {
        persons: persons.length,
        mealPlans: mealPlans.length,
        shoppingLists: shoppingLists.length,
        feedbackRecords: feedbackRecords.length,
      },
    };
  },
});
