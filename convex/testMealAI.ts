import { createThread } from "@convex-dev/agent";
import { z } from "zod";
import { components } from "./_generated/api";
import { action } from "./_generated/server";
import { createConfiguredTestAgent, getMealAiConfig } from "./aiProvider";
import type { ActionCtx } from "./_generated/server";

const DAY_VALUES = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const MEAL_TYPE_VALUES = ["breakfast", "lunch", "dinner", "snacks"] as const;

type DayValue = (typeof DAY_VALUES)[number];
type MealTypeValue = (typeof MEAL_TYPE_VALUES)[number];

const DEFAULT_MEAL_TYPE_BY_INDEX: Record<number, MealTypeValue> = {
  0: "breakfast",
  1: "lunch",
  2: "dinner",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeDayValue(value: unknown): DayValue | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return DAY_VALUES.includes(normalized as DayValue) ? (normalized as DayValue) : null;
}

function normalizeMealTypeValue(value: unknown): MealTypeValue | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === "snack") {
    return "snacks";
  }

  return MEAL_TYPE_VALUES.includes(normalized as MealTypeValue)
    ? (normalized as MealTypeValue)
    : null;
}

function normalizeIngredientList(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }
      if (isRecord(item) && typeof item.name === "string") {
        return item.name;
      }
      return null;
    })
    .filter((item): item is string => Boolean(item));
}

function normalizeMealEntry(
  rawMeal: Record<string, unknown>,
  fallbackType: MealTypeValue | null
): { type: MealTypeValue; name: string; description: string; ingredients: string[] } | null {
  const type = normalizeMealTypeValue(rawMeal.type) ?? fallbackType;
  if (!type) {
    return null;
  }

  const nameCandidate =
    rawMeal.name ?? rawMeal.meal_name ?? rawMeal.title ?? rawMeal.meal;
  const descriptionCandidate =
    rawMeal.description ?? rawMeal.summary ?? rawMeal.notes ?? "";

  return {
    type,
    name: typeof nameCandidate === "string" ? nameCandidate : "Untitled meal",
    description: typeof descriptionCandidate === "string" ? descriptionCandidate : "",
    ingredients: normalizeIngredientList(rawMeal.ingredients),
  };
}

function inferMealTypeFromIndex(index: number): MealTypeValue | null {
  return DEFAULT_MEAL_TYPE_BY_INDEX[index] ?? null;
}

function normalizeMealPlanObject(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }

  const dayFromKeyedObject = DAY_VALUES.flatMap((dayKey) => {
    const keyedDay = value[dayKey];
    if (!isRecord(keyedDay)) {
      return [];
    }

    return [{ day: dayKey, ...keyedDay }];
  });

  const rawDays = Array.isArray(value.days)
    ? value.days
    : dayFromKeyedObject.length > 0
      ? dayFromKeyedObject
      : [];

  const days = rawDays
    .map((rawDay) => {
      if (!isRecord(rawDay)) {
        return null;
      }

      const normalizedDay =
        normalizeDayValue(rawDay.day) ??
        (rawDays.length === 1 ? "monday" : null);
      if (!normalizedDay) {
        return null;
      }

      const rawMeals = Array.isArray(rawDay.meals) ? rawDay.meals : [];
      const meals = rawMeals
        .flatMap((rawMeal, mealIndex) => {
          if (!isRecord(rawMeal)) {
            return [];
          }

          const mealTypeFromContainer =
            normalizeMealTypeValue(rawMeal.type) ??
            normalizeMealTypeValue(rawMeal.name) ??
            normalizeMealTypeValue(rawMeal.meal);

          const rawDishes = Array.isArray(rawMeal.dishes) ? rawMeal.dishes : [];
          if (rawDishes.length > 0) {
            return rawDishes
              .map((dish, dishIndex) => {
                if (!isRecord(dish)) {
                  return null;
                }
                return normalizeMealEntry(
                  dish,
                  mealTypeFromContainer ?? inferMealTypeFromIndex(dishIndex)
                );
              })
              .filter(
                (
                  meal
                ): meal is {
                  type: MealTypeValue;
                  name: string;
                  description: string;
                  ingredients: string[];
                } => Boolean(meal)
              );
          }

          const normalizedMeal = normalizeMealEntry(
            rawMeal,
            mealTypeFromContainer ?? inferMealTypeFromIndex(mealIndex)
          );
          return normalizedMeal ? [normalizedMeal] : [];
        })
        .filter(
          (
            meal
          ): meal is {
            type: MealTypeValue;
            name: string;
            description: string;
            ingredients: string[];
          } => Boolean(meal)
        );

      return {
        day: normalizedDay,
        meals,
      };
    })
    .filter((day): day is { day: DayValue; meals: Array<{ type: MealTypeValue; name: string; description: string; ingredients: string[] }> } => Boolean(day));

  return { days };
}

function createConfigSnapshot(): string {
  const config = getMealAiConfig();
  return `${config.provider}:${config.model}`;
}

// Simple test to verify the configured AI provider path using structured output
export const testConfiguredAI = action({
  args: {},
  handler: async (ctx: ActionCtx): Promise<{ success: boolean; message: string; data?: unknown }> => {
    try {
      const config = createConfigSnapshot();
      const testAgent = createConfiguredTestAgent();
      console.log(`Testing configured AI provider path (${config})...`);
      
      // Create a proper thread first
      const threadId = await createThread(ctx, components.agent, {});
      
      const result = await testAgent.generateObject(
        ctx,
        { threadId },
        {
          prompt:
            "Generate a simple breakfast meal with name, description, and 3-5 ingredients. Return only valid json.",
          output: "no-schema",
        }
      );

      console.log("Configured AI raw test result:", result.object);

      const objectResult = result.object as Record<string, unknown>;
      const normalized = {
        ...objectResult,
        name: typeof objectResult.name === "string" ? objectResult.name : objectResult.meal_name,
      };

      const parsed = z.object({
        name: z.string(),
        description: z.string(),
        ingredients: z.array(z.string()),
      }).parse(normalized);

      console.log("Configured AI test result:", parsed);

      return {
        success: true,
        message: `Configured AI provider is working (${config}).`,
        data: parsed,
      };
    } catch (error) {
      const config = createConfigSnapshot();
      console.error(`Configured AI test failed (${config}):`, error);
      return {
        success: false,
        message: `Configured AI test failed (${config}): ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});

// Test generating a mini meal plan with the configured provider path
export const testConfiguredMealPlan = action({
  args: {},
  handler: async (ctx: ActionCtx): Promise<{ success: boolean; message: string; mealPlan?: unknown }> => {
    try {
      const config = createConfigSnapshot();
      const testAgent = createConfiguredTestAgent();
      console.log(`Testing configured AI meal plan generation (${config})...`);

      // Create a proper thread first
      const threadId = await createThread(ctx, components.agent, {});

      const result = await testAgent.generateObject(
        ctx,
        { threadId },
        {
          prompt: `Generate a meal plan for one day (Monday) with breakfast, lunch, and dinner.

Constraints:
- Vegetarian meals only
- Quick preparation (under 30 minutes)

Return a structured meal plan with days array containing one day with meals array.
Return only valid json.`,
          output: "no-schema",
        }
      );

      console.log("Configured AI raw meal plan result:", result.object);

      const normalizedMealPlan = normalizeMealPlanObject(result.object);

      const parsed = z.object({
        days: z.array(
          z.object({
            day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
            meals: z.array(
              z.object({
                type: z.enum(["breakfast", "lunch", "dinner", "snacks"]),
                name: z.string(),
                description: z.string(),
                ingredients: z.array(z.string()),
              })
            ),
          })
        ),
      }).parse(normalizedMealPlan);

      console.log("Configured AI meal plan result:", JSON.stringify(parsed, null, 2));

      return {
        success: true,
        message: `Configured AI meal plan generation is working (${config}).`,
        mealPlan: parsed,
      };
    } catch (error) {
      const config = createConfigSnapshot();
      console.error(`Configured AI meal plan test failed (${config}):`, error);
      return {
        success: false,
        message: `Configured AI meal plan test failed (${config}): ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});
