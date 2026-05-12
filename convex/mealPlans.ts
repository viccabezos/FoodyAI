import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { normalizeIngredient, normalizeIngredientName, parseIngredientFromText } from "../lib/mealIngredients";
import { requireOwnedHousehold, requireOwnedMealPlan } from './auth';

const ingredientValidator = v.union(
  v.string(),
  v.object({
    name: v.string(),
    normalizedName: v.string(),
    quantity: v.optional(v.number()),
    unit: v.optional(v.string()),
    category: v.optional(v.string()),
  })
);

const learningContextValidator = v.object({
  positiveMeals: v.array(v.string()),
  negativeMeals: v.array(v.string()),
  positiveIngredients: v.array(v.string()),
  negativeIngredients: v.array(v.string()),
  avoidRecentMeals: v.array(v.string()),
  positiveNotes: v.array(v.string()),
  negativeNotes: v.array(v.string()),
  sourceFeedbackCount: v.number(),
  consideredWindowDays: v.number(),
  generatedAt: v.number(),
  summary: v.string(),
});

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
            ingredients: v.array(ingredientValidator),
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
    learningContext: v.optional(learningContextValidator),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

    const normalizedDays = args.days.map((day) => ({
      ...day,
      meals: day.meals.map((meal) => ({
        ...meal,
        ingredients: meal.ingredients.map((ingredient) => normalizeIngredient(ingredient)),
      })),
    }));

    const mealPlanId = await ctx.db.insert("mealPlans", {
      householdId: args.householdId,
      weekStart: args.weekStart,
      status: "active",
      days: normalizedDays,
      generatedAt: Date.now(),
      params: args.params,
      learningContext: args.learningContext,
    });
    return mealPlanId;
  },
});

export const get = query({
  args: {
    id: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    return await requireOwnedMealPlan(ctx, args.id);
  },
});

export const getByHousehold = query({
  args: {
    householdId: v.id("households"),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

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
    await requireOwnedHousehold(ctx, args.householdId);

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
    await requireOwnedMealPlan(ctx, args.id);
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
        ingredients: v.array(ingredientValidator),
        calories: v.optional(v.number()),
        prepTime: v.optional(v.number()),
      }),
  },
  handler: async (ctx, args) => {
    const mealPlan = await requireOwnedMealPlan(ctx, args.mealPlanId);

    const updatedDays = [...mealPlan.days];
    if (updatedDays[args.dayIndex] && updatedDays[args.dayIndex].meals[args.mealIndex]) {
      updatedDays[args.dayIndex].meals[args.mealIndex] = {
        ...args.newMeal,
        ingredients: args.newMeal.ingredients.map((ingredient) => normalizeIngredient(ingredient)),
      };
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
    const mealPlan = await requireOwnedMealPlan(ctx, args.mealPlanId);

    const updatedDays = [...mealPlan.days];
    const meal = updatedDays[args.dayIndex]?.meals[args.mealIndex];
    
    if (meal) {
      const oldIngredientKey = normalizeIngredientName(args.oldIngredient);
      meal.ingredients = meal.ingredients.map((ingredient) => {
        const normalized = normalizeIngredient(ingredient);
        if (normalized.normalizedName === oldIngredientKey) {
          return parseIngredientFromText(args.newIngredient);
        }
        return normalized;
      });
    }

    await ctx.db.patch(args.mealPlanId, { days: updatedDays });
    return { success: true };
  },
});
