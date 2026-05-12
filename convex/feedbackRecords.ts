import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { normalizeIngredientName } from "../lib/mealIngredients";
import { requireOwnedHousehold, requireOwnedMealPlan, requireOwnedPerson } from './auth';

type LearningSignalSummary = {
  mealName: string;
  count: number;
  averageRating: number;
};

type LearningSignals = {
  positiveMeals: LearningSignalSummary[];
  negativeMeals: LearningSignalSummary[];
  positiveIngredients: string[];
  negativeIngredients: string[];
  positiveNotes: string[];
  negativeNotes: string[];
  sourceFeedbackCount: number;
  consideredWindowDays: number;
};

function ensureRatingRange(rating: number): void {
  if (rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }
}

function isLatestFeedback(record: { isLatest?: boolean }): boolean {
  return record.isLatest !== false;
}

function truncateNotes(notes: string | undefined): string | null {
  if (!notes) {
    return null;
  }
  const normalized = notes.trim().replace(/\s+/g, " ");
  if (normalized.length === 0) {
    return null;
  }
  return normalized.slice(0, 160);
}

function toRankedNames(stats: Map<string, number>, minCount: number, limit: number): string[] {
  return Array.from(stats.entries())
    .filter(([, count]) => count >= minCount)
    .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])))
    .slice(0, limit)
    .map(([name]) => name);
}

function toRankedSignals(
  stats: Map<string, { count: number; totalRating: number }>,
  minCount: number
): LearningSignalSummary[] {
  return Array.from(stats.entries())
    .map(([mealName, value]) => ({
      mealName,
      count: value.count,
      averageRating: Number((value.totalRating / value.count).toFixed(2)),
    }))
    .filter((item) => item.count >= minCount)
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : b.averageRating - a.averageRating));
}

function deriveLearningSignals(args: {
  feedback: Array<{
    rating: number;
    mealName?: string;
    notes?: string;
    updatedAt: number;
    ingredientNames: string[];
  }>;
  lookbackDays: number;
}): LearningSignals {
  const { feedback, lookbackDays } = args;
  const cutoffMs = Date.now() - lookbackDays * 24 * 60 * 60 * 1000;
  const recentFeedback = feedback.filter((record) => record.updatedAt >= cutoffMs);

  const positiveMealStats = new Map<string, { count: number; totalRating: number }>();
  const negativeMealStats = new Map<string, { count: number; totalRating: number }>();
  const positiveNotes: string[] = [];
  const negativeNotes: string[] = [];
  const positiveIngredientStats = new Map<string, number>();
  const negativeIngredientStats = new Map<string, number>();

  for (const record of recentFeedback) {
    const mealName = record.mealName?.trim();
    const note = truncateNotes(record.notes);

    if (record.rating >= 4) {
      if (mealName) {
        const current = positiveMealStats.get(mealName) ?? { count: 0, totalRating: 0 };
        current.count += 1;
        current.totalRating += record.rating;
        positiveMealStats.set(mealName, current);
      }
      if (note && positiveNotes.length < 8) {
        positiveNotes.push(note);
      }
      for (const ingredientName of record.ingredientNames) {
        positiveIngredientStats.set(
          ingredientName,
          (positiveIngredientStats.get(ingredientName) ?? 0) + 1
        );
      }
    }

    if (record.rating <= 2) {
      if (mealName) {
        const current = negativeMealStats.get(mealName) ?? { count: 0, totalRating: 0 };
        current.count += 1;
        current.totalRating += record.rating;
        negativeMealStats.set(mealName, current);
      }
      if (note && negativeNotes.length < 8) {
        negativeNotes.push(note);
      }
      for (const ingredientName of record.ingredientNames) {
        negativeIngredientStats.set(
          ingredientName,
          (negativeIngredientStats.get(ingredientName) ?? 0) + 1
        );
      }
    }
  }

  return {
    positiveMeals: toRankedSignals(positiveMealStats, 2),
    negativeMeals: toRankedSignals(negativeMealStats, 2),
    positiveIngredients: toRankedNames(positiveIngredientStats, 2, 12),
    negativeIngredients: toRankedNames(negativeIngredientStats, 2, 12),
    positiveNotes,
    negativeNotes,
    sourceFeedbackCount: recentFeedback.length,
    consideredWindowDays: lookbackDays,
  };
}

export const submitMealFeedback = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
    memberId: v.optional(v.id("persons")),
    day: v.string(),
    mealType: v.string(),
    mealName: v.string(),
    rating: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    ensureRatingRange(args.rating);

    const mealPlan = await requireOwnedMealPlan(ctx, args.mealPlanId);
    if (args.memberId) {
      const member = await requireOwnedPerson(ctx, args.memberId);
      if (member.householdId !== mealPlan.householdId) {
        throw new Error('Member does not belong to this household');
      }
    }

    const now = Date.now();
    const feedbackId = await ctx.db.insert("feedbackRecords", {
      householdId: mealPlan.householdId,
      mealPlanId: args.mealPlanId,
      weekStart: mealPlan.weekStart,
      memberId: args.memberId,
      feedbackKind: "meal",
      day: args.day,
      mealType: args.mealType,
      mealName: args.mealName,
      rating: args.rating,
      notes: args.notes,
      isLatest: true,
      createdAt: now,
      updatedAt: now,
    });

    return {
      success: true,
      feedbackId,
    };
  },
});

export const submitWeeklyFeedback = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
    memberId: v.optional(v.id("persons")),
    rating: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    ensureRatingRange(args.rating);

    const mealPlan = await requireOwnedMealPlan(ctx, args.mealPlanId);
    if (args.memberId) {
      const member = await requireOwnedPerson(ctx, args.memberId);
      if (member.householdId !== mealPlan.householdId) {
        throw new Error('Member does not belong to this household');
      }
    }

    const now = Date.now();
    const feedbackId = await ctx.db.insert("feedbackRecords", {
      householdId: mealPlan.householdId,
      mealPlanId: args.mealPlanId,
      weekStart: mealPlan.weekStart,
      memberId: args.memberId,
      feedbackKind: "weekly",
      rating: args.rating,
      notes: args.notes,
      isLatest: true,
      createdAt: now,
      updatedAt: now,
    });

    return {
      success: true,
      feedbackId,
    };
  },
});

export const editFeedback = mutation({
  args: {
    feedbackId: v.id("feedbackRecords"),
    rating: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    ensureRatingRange(args.rating);

    const existing = await ctx.db.get(args.feedbackId);
    if (!existing) {
      throw new Error("Feedback record not found");
    }
    await requireOwnedHousehold(ctx, existing.householdId);

    const now = Date.now();
    if (isLatestFeedback(existing)) {
      await ctx.db.patch(existing._id, {
        isLatest: false,
        supersededAt: now,
        updatedAt: now,
      });
    }

    const nextFeedbackId = await ctx.db.insert("feedbackRecords", {
      householdId: existing.householdId,
      mealPlanId: existing.mealPlanId,
      weekStart: existing.weekStart,
      memberId: existing.memberId,
      feedbackKind: existing.feedbackKind,
      day: existing.day,
      mealType: existing.mealType,
      mealName: existing.mealName,
      rating: args.rating,
      notes: args.notes,
      previousFeedbackId: existing._id,
      rootFeedbackId: existing.rootFeedbackId ?? existing._id,
      isLatest: true,
      createdAt: now,
      updatedAt: now,
    });

    return {
      success: true,
      feedbackId: nextFeedbackId,
      previousFeedbackId: existing._id,
    };
  },
});

export const getByMealPlan = query({
  args: {
    mealPlanId: v.id("mealPlans"),
    includeSuperseded: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    const feedback = await ctx.db
      .query("feedbackRecords")
      .withIndex("by_meal_plan", (q) => q.eq("mealPlanId", args.mealPlanId))
      .collect();

    const includeSuperseded = args.includeSuperseded === true;
    return feedback
      .filter((record) => includeSuperseded || isLatestFeedback(record))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const getByHouseholdWeek = query({
  args: {
    householdId: v.id("households"),
    weekStart: v.number(),
    includeSuperseded: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

    const feedback = await ctx.db
      .query("feedbackRecords")
      .withIndex("by_household_week", (q) =>
        q.eq("householdId", args.householdId).eq("weekStart", args.weekStart)
      )
      .collect();

    const includeSuperseded = args.includeSuperseded === true;
    return feedback
      .filter((record) => includeSuperseded || isLatestFeedback(record))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const getLearningSignals = query({
  args: {
    householdId: v.id("households"),
    lookbackDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireOwnedHousehold(ctx, args.householdId);

    const feedback = await ctx.db
      .query("feedbackRecords")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .collect();

    const latestFeedback = feedback
      .filter((record) => isLatestFeedback(record))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 300);

    const mealPlanById = new Map<
      string,
      {
        days: Array<{
          day: string;
          meals: Array<{
            type: string;
            name: string;
            ingredients: Array<
              string | { name: string; normalizedName?: string }
            >;
          }>;
        }>;
      }
    >();
    for (const record of latestFeedback) {
      const mealPlanId = String(record.mealPlanId);
      if (!mealPlanById.has(mealPlanId)) {
        const mealPlan = await ctx.db.get(record.mealPlanId);
        if (mealPlan) {
          mealPlanById.set(mealPlanId, mealPlan as {
            days: Array<{
              day: string;
              meals: Array<{
                type: string;
                name: string;
                ingredients: Array<string | { name: string; normalizedName?: string }>;
              }>;
            }>;
          });
        }
      }
    }

    const feedbackWithIngredients = latestFeedback.map((record) => {
      const mealPlan = mealPlanById.get(String(record.mealPlanId));
      const dayKey = record.day?.toLowerCase();
      const mealTypeKey = record.mealType?.toLowerCase();
      const mealNameKey = record.mealName?.trim().toLowerCase();

      const day = mealPlan?.days.find((candidate: { day: string }) => candidate.day.toLowerCase() === dayKey);
      const meal = day?.meals.find((candidate: { type: string; name: string }) => {
        const sameType = candidate.type.toLowerCase() === mealTypeKey;
        const sameName = candidate.name.trim().toLowerCase() === mealNameKey;
        return sameType && sameName;
      });

      const ingredientNames = (meal?.ingredients ?? []).map((ingredient: string | { name: string; normalizedName?: string }) => {
        if (typeof ingredient === "string") {
          return normalizeIngredientName(ingredient);
        }
        return normalizeIngredientName(ingredient.normalizedName || ingredient.name);
      });

      return {
        ...record,
        ingredientNames,
      };
    });

    return deriveLearningSignals({
      feedback: feedbackWithIngredients,
      lookbackDays: args.lookbackDays ?? 84,
    });
  },
});
