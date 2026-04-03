import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const normalizedIngredient = v.object({
  name: v.string(),
  normalizedName: v.string(),
  quantity: v.optional(v.number()),
  unit: v.optional(v.string()),
  category: v.optional(v.string()),
});

const ingredientValue = v.union(v.string(), normalizedIngredient);

export default defineSchema({
  households: defineTable({
    name: v.string(),
    ownerId: v.string(), // Mock user ID for Milestone 1
    createdAt: v.number(),
  })
    .index("by_owner", ["ownerId"]),

  persons: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    constraints: v.optional(v.string()), // Free text dietary constraints
    constraintsFileId: v.optional(v.id("_storage")), // PDF file storage ID
    preferences: v.object({
      likes: v.array(v.string()),
      dislikes: v.array(v.string()),
    }),
    mealsConfig: v.object({
      breakfast: v.boolean(),
      lunch: v.boolean(),
      dinner: v.boolean(),
      snacks: v.boolean(),
    }),
    goals: v.optional(v.string()), // weight loss, anti-inflammatory, etc.
    createdAt: v.number(),
  })
    .index("by_household", ["householdId"]),

  mealPlans: defineTable({
    householdId: v.id("households"),
    weekStart: v.number(), // Timestamp for the week start
    status: v.string(), // "generating", "active", "archived"
    days: v.array(
      v.object({
        day: v.string(), // "monday", "tuesday", etc.
        meals: v.array(
          v.object({
            type: v.string(), // "breakfast", "lunch", "dinner", "snacks"
            name: v.string(),
            description: v.string(),
            ingredients: v.array(ingredientValue),
            calories: v.optional(v.number()),
            prepTime: v.optional(v.number()), // minutes
          })
        ),
      })
    ),
    generatedAt: v.number(),
    params: v.object({
      budget: v.optional(v.string()), // "low", "medium", "high"
      effort: v.optional(v.string()), // "quick", "moderate", "elaborate"
      cuisine: v.optional(v.string()), // "french", "italian", "asian", etc.
    }),
    learningContext: v.optional(
      v.object({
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
      })
    ),
  })
    .index("by_household", ["householdId"])
    .index("by_household_week", ["householdId", "weekStart"]),

  shoppingLists: defineTable({
    householdId: v.id("households"),
    mealPlanId: v.id("mealPlans"),
    weekStart: v.number(),
    items: v.array(
      v.object({
        name: v.string(),
        normalizedName: v.string(),
        quantity: v.optional(v.number()),
        unit: v.optional(v.string()),
        category: v.optional(v.string()),
      })
    ),
    generatedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_household", ["householdId"])
    .index("by_household_meal_plan", ["householdId", "mealPlanId"])
    .index("by_meal_plan", ["mealPlanId"]),

  feedbackRecords: defineTable({
    householdId: v.id("households"),
    mealPlanId: v.id("mealPlans"),
    weekStart: v.number(),
    memberId: v.optional(v.id("persons")),
    feedbackKind: v.optional(v.string()),
    day: v.optional(v.string()),
    mealType: v.optional(v.string()),
    mealName: v.optional(v.string()),
    rating: v.number(),
    notes: v.optional(v.string()),
    previousFeedbackId: v.optional(v.id("feedbackRecords")),
    rootFeedbackId: v.optional(v.id("feedbackRecords")),
    isLatest: v.optional(v.boolean()),
    supersededAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_household", ["householdId"])
    .index("by_household_meal_plan", ["householdId", "mealPlanId"])
    .index("by_meal_plan", ["mealPlanId"])
    .index("by_household_week", ["householdId", "weekStart"])
    .index("by_household_week_member", ["householdId", "weekStart", "memberId"]),
});
