import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const save = mutation({
  args: {
    householdId: v.id("households"),
    weekStart: v.number(),
    days: v.array(
      v.object({
        day: v.string(),
        meals: v.array(
          v.object({
            type: v.string(),
            name: v.string(),
            description: v.string(),
            ingredients: v.array(v.string()),
            calories: v.optional(v.number()),
            prepTime: v.optional(v.number()),
          })
        ),
      })
    ),
    params: v.object({
      budget: v.optional(v.string()),
      effort: v.optional(v.string()),
      cuisine: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const mealPlanId = await ctx.db.insert("mealPlans", {
      householdId: args.householdId,
      weekStart: args.weekStart,
      status: "active",
      days: args.days,
      generatedAt: Date.now(),
      params: args.params,
    });
    return mealPlanId;
  },
});

export const get = query({
  args: {
    id: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByHousehold = query({
  args: {
    householdId: v.id("households"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("mealPlans")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .order("desc")
      .collect();
  },
});

export const getByHouseholdAndWeek = query({
  args: {
    householdId: v.id("households"),
    weekStart: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("mealPlans")
      .withIndex("by_household_week", (q) =>
        q.eq("householdId", args.householdId).eq("weekStart", args.weekStart)
      )
      .first();
  },
});

export const deletePlan = mutation({
  args: {
    id: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

export const updateMeal = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
    dayIndex: v.number(),
    mealIndex: v.number(),
    newMeal: v.object({
      type: v.string(),
      name: v.string(),
      description: v.string(),
      ingredients: v.array(v.string()),
      calories: v.optional(v.number()),
      prepTime: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const mealPlan = await ctx.db.get(args.mealPlanId);
    if (!mealPlan) {
      throw new Error("Meal plan not found");
    }

    const updatedDays = [...mealPlan.days];
    if (updatedDays[args.dayIndex] && updatedDays[args.dayIndex].meals[args.mealIndex]) {
      updatedDays[args.dayIndex].meals[args.mealIndex] = args.newMeal;
    }

    await ctx.db.patch(args.mealPlanId, { days: updatedDays });
    return { success: true };
  },
});

export const substituteIngredient = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
    dayIndex: v.number(),
    mealIndex: v.number(),
    oldIngredient: v.string(),
    newIngredient: v.string(),
  },
  handler: async (ctx, args) => {
    const mealPlan = await ctx.db.get(args.mealPlanId);
    if (!mealPlan) {
      throw new Error("Meal plan not found");
    }

    const updatedDays = [...mealPlan.days];
    const meal = updatedDays[args.dayIndex]?.meals[args.mealIndex];
    
    if (meal) {
      meal.ingredients = meal.ingredients.map(ing =>
        ing.toLowerCase() === args.oldIngredient.toLowerCase()
          ? args.newIngredient
          : ing
      );
    }

    await ctx.db.patch(args.mealPlanId, { days: updatedDays });
    return { success: true };
  },
});
