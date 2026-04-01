import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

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
            ingredients: v.array(v.string()),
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
  })
    .index("by_household", ["householdId"])
    .index("by_household_week", ["householdId", "weekStart"]),
});
