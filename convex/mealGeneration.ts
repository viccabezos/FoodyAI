import { v } from "convex/values";
import { generateText } from "ai";
import { z } from "zod";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { mealPlanSchema, type MealPlan } from "../lib/schemas/mealPlan";
import { normalizeIngredient, parseIngredientFromText } from "../lib/mealIngredients";
import { getMealAiConfig, getMealLanguageModel, getMealPlanningInstructions } from "./aiProvider";
import type { ActionCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const regeneratedMealSchema = z.object({
  type: z.string(),
  name: z.string(),
  description: z.string(),
  ingredients: z.array(z.union([
    z.string(),
    z.object({
      name: z.string(),
      normalizedName: z.string(),
      quantity: z.number().optional(),
      unit: z.string().optional(),
      category: z.string().optional(),
    }),
  ])),
  calories: z.number().optional(),
  prepTime: z.number().optional(),
});

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetryMealCall(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return message.includes("operation was aborted") || message.includes("504") || message.includes("timeout");
}

function parseObjectFromText(raw: string): unknown {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Model did not return valid JSON");
  }
}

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

function normalizeNumberValue(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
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

function normalizeGeneratedMeal(value: unknown): {
  type: MealTypeValue;
  name: string;
  description: string;
  ingredients: string[];
  calories?: number;
  prepTime?: number;
} | null {
  if (!isRecord(value)) {
    return null;
  }

  const type = normalizeMealTypeValue(value.type);
  if (!type) {
    return null;
  }

  const calories = normalizeNumberValue(value.calories);
  const prepTime = normalizeNumberValue(value.prepTime);

  return {
    type,
    name:
      typeof value.name === "string"
        ? value.name
        : typeof value.meal_name === "string"
          ? value.meal_name
          : "Untitled meal",
    description:
      typeof value.description === "string"
        ? value.description
        : typeof value.summary === "string"
          ? value.summary
          : "",
    ingredients: normalizeIngredientList(value.ingredients),
    ...(calories !== undefined ? { calories } : {}),
    ...(prepTime !== undefined ? { prepTime } : {}),
  };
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

      const day = normalizeDayValue(rawDay.day);
      if (!day) {
        return null;
      }

      const meals = (Array.isArray(rawDay.meals) ? rawDay.meals : [])
        .map((rawMeal) => normalizeGeneratedMeal(rawMeal))
        .filter(
          (
            meal
          ): meal is {
            type: MealTypeValue;
            name: string;
            description: string;
            ingredients: string[];
            calories?: number;
            prepTime?: number;
          } => Boolean(meal)
        );

      return {
        day,
        meals,
      };
    })
    .filter(
      (
        day
      ): day is {
        day: DayValue;
        meals: Array<{
          type: MealTypeValue;
          name: string;
          description: string;
          ingredients: string[];
          calories?: number;
          prepTime?: number;
        }>;
      } => Boolean(day)
    );

  return { days };
}

function normalizeRegeneratedMealObject(value: unknown): unknown {
  const meal = normalizeGeneratedMeal(value);
  if (!meal) {
    return value;
  }

  return meal;
}

type LearningContextPayload = {
  positiveMeals: string[];
  negativeMeals: string[];
  positiveIngredients: string[];
  negativeIngredients: string[];
  avoidRecentMeals: string[];
  positiveNotes: string[];
  negativeNotes: string[];
  sourceFeedbackCount: number;
  consideredWindowDays: number;
  generatedAt: number;
  summary: string;
};

function takeUnique(values: string[], limit: number): string[] {
  const seen = new Set<string>();
  const output: string[] = [];
  for (const value of values) {
    const normalized = value.trim();
    if (!normalized) {
      continue;
    }
    const key = normalized.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    output.push(normalized);
    if (output.length >= limit) {
      break;
    }
  }
  return output;
}

function deriveRecentMealAvoidList(args: {
  mealPlans: Array<{
    weekStart: number;
    days: Array<{
      day: string;
      meals: Array<{ name: string }>;
    }>;
  }>;
  currentWeekStart: number;
}): string[] {
  const recentPlans = args.mealPlans
    .filter((plan) => plan.weekStart < args.currentWeekStart)
    .sort((a, b) => b.weekStart - a.weekStart)
    .slice(0, 2);

  const recentMealNames: string[] = [];
  for (const plan of recentPlans) {
    for (const day of plan.days) {
      for (const meal of day.meals) {
        recentMealNames.push(meal.name);
      }
    }
  }

  return takeUnique(recentMealNames, 14);
}

function buildLearningContext(args: {
  feedbackSignals: {
    positiveMeals: Array<{ mealName: string }>;
    negativeMeals: Array<{ mealName: string }>;
    positiveIngredients: string[];
    negativeIngredients: string[];
    positiveNotes: string[];
    negativeNotes: string[];
    sourceFeedbackCount: number;
    consideredWindowDays: number;
  };
  avoidRecentMeals: string[];
}): LearningContextPayload {
  const positiveMeals = takeUnique(args.feedbackSignals.positiveMeals.map((item) => item.mealName), 10);
  const negativeMeals = takeUnique(args.feedbackSignals.negativeMeals.map((item) => item.mealName), 10);
  const positiveIngredients = takeUnique(args.feedbackSignals.positiveIngredients, 12);
  const negativeIngredients = takeUnique(args.feedbackSignals.negativeIngredients, 12);

  const summaryParts: string[] = [];
  if (positiveMeals.length > 0 || positiveIngredients.length > 0) {
    summaryParts.push("Favor patterns with repeated positive feedback.");
  }
  if (negativeMeals.length > 0 || negativeIngredients.length > 0) {
    summaryParts.push("Avoid patterns with repeated negative feedback.");
  }
  if (args.avoidRecentMeals.length > 0) {
    summaryParts.push("Reduce recent meal repetition from prior weeks.");
  }
  if (summaryParts.length === 0) {
    summaryParts.push("No strong feedback patterns yet; keep variety and gather new signals.");
  }

  return {
    positiveMeals,
    negativeMeals,
    positiveIngredients,
    negativeIngredients,
    avoidRecentMeals: args.avoidRecentMeals,
    positiveNotes: takeUnique(args.feedbackSignals.positiveNotes, 6),
    negativeNotes: takeUnique(args.feedbackSignals.negativeNotes, 6),
    sourceFeedbackCount: args.feedbackSignals.sourceFeedbackCount,
    consideredWindowDays: args.feedbackSignals.consideredWindowDays,
    generatedAt: Date.now(),
    summary: summaryParts.join(" "),
  };
}

function learningContextToPrompt(context: LearningContextPayload): string {
  const lines: string[] = [];
  lines.push("Learned planning context from household feedback:");
  lines.push(`- Source feedback count: ${context.sourceFeedbackCount} over last ${context.consideredWindowDays} days`);
  lines.push(`- Guidance summary: ${context.summary}`);

  if (context.positiveMeals.length > 0) {
    lines.push(`- Prefer these meal patterns: ${context.positiveMeals.join(", ")}`);
  }
  if (context.negativeMeals.length > 0) {
    lines.push(`- Avoid or deprioritize these meals: ${context.negativeMeals.join(", ")}`);
  }
  if (context.positiveIngredients.length > 0) {
    lines.push(`- Preferred ingredients from repeated positives: ${context.positiveIngredients.join(", ")}`);
  }
  if (context.negativeIngredients.length > 0) {
    lines.push(`- Ingredients to avoid from repeated negatives: ${context.negativeIngredients.join(", ")}`);
  }
  if (context.avoidRecentMeals.length > 0) {
    lines.push(`- Do not repeat these recent meals unless strongly justified: ${context.avoidRecentMeals.join(", ")}`);
  }
  if (context.positiveNotes.length > 0) {
    lines.push(`- Positive note snippets: ${context.positiveNotes.map((note) => `"${note}"`).join("; ")}`);
  }
  if (context.negativeNotes.length > 0) {
    lines.push(`- Negative note snippets: ${context.negativeNotes.map((note) => `"${note}"`).join("; ")}`);
  }

  return lines.join("\n");
}

function buildHouseholdContext(args: {
  household: { name: string };
  persons: Array<{
    name: string;
    constraints?: string;
    goals?: string;
    preferences?: { likes: string[]; dislikes: string[] };
    mealsConfig?: Record<string, boolean>;
  }>;
  params?: { budget?: string; effort?: string; cuisine?: string };
}): string {
  let context = `Household: ${args.household.name}\n\nMembers:\n`;
  for (const person of args.persons) {
    context += `- ${person.name}:\n`;
    if (person.constraints) {
      context += `  Constraints: ${person.constraints}\n`;
    }
    if (person.goals) {
      context += `  Goals: ${person.goals}\n`;
    }
    const likes = person.preferences?.likes ?? [];
    if (likes.length > 0) {
      context += `  Likes: ${likes.join(", ")}\n`;
    }
    const dislikes = person.preferences?.dislikes ?? [];
    if (dislikes.length > 0) {
      context += `  Dislikes: ${dislikes.join(", ")}\n`;
    }
    const meals = Object.entries(person.mealsConfig ?? {})
      .filter(([, enabled]) => enabled)
      .map(([meal]) => meal);
    if (meals.length > 0) {
      context += `  Participates in: ${meals.join(", ")}\n`;
    }
  }

  if (args.params && (args.params.budget || args.params.effort || args.params.cuisine)) {
    context += "\nGeneration parameters:\n";
    if (args.params.budget) context += `- Budget: ${args.params.budget}\n`;
    if (args.params.effort) context += `- Effort level: ${args.params.effort}\n`;
    if (args.params.cuisine) context += `- Cuisine: ${args.params.cuisine}\n`;
  }

  return context;
}

async function generateJsonWithRetries(args: {
  modelName: string;
  system: string;
  prompt: string;
}): Promise<unknown> {
  const { modelName, system, prompt } = args;
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const result = await generateText({
        model: getMealLanguageModel({ provider: "openrouter", model: modelName }),
        system,
        prompt,
        maxRetries: 0,
      });

      return parseObjectFromText(result.text);
    } catch (error) {
      lastError = error;

      if (attempt === 3 || !shouldRetryMealCall(error)) {
        break;
      }

      await delay(attempt * 1200);
    }
  }

  throw lastError;
}

export const generateMealPlan = action({
  args: {
    householdId: v.id("households"),
    weekStart: v.number(),
    params: v.optional(v.object({
      budget: v.optional(v.string()),
      effort: v.optional(v.string()),
      cuisine: v.optional(v.string()),
    })),
  },
  handler: async (ctx: ActionCtx, args: { householdId: Id<"households">; weekStart: number; params?: { budget?: string; effort?: string; cuisine?: string } }): Promise<{ success: boolean; mealPlanId: string; days: MealPlan["days"] }> => {
    try {
      const config = getMealAiConfig();
      console.log(`Meal generation model config: ${config.provider}:${config.model}`);

      // Get household data
      const household = await ctx.runQuery(api.households.get, { id: args.householdId });
      if (!household) {
        throw new Error("Household not found");
      }

      // Get all persons in household
      const persons = await ctx.runQuery(api.persons.getByHousehold, { householdId: args.householdId });

      const householdContext = buildHouseholdContext({
        household,
        persons,
        params: args.params,
      });

      const feedbackSignals = await ctx.runQuery(api.feedbackRecords.getLearningSignals, {
        householdId: args.householdId,
        lookbackDays: 84,
      });
      const mealPlanHistory = await ctx.runQuery(api.mealPlans.getByHousehold, {
        householdId: args.householdId,
      });
      const avoidRecentMeals = deriveRecentMealAvoidList({
        mealPlans: mealPlanHistory,
        currentWeekStart: args.weekStart,
      });
      const learningContext = buildLearningContext({
        feedbackSignals,
        avoidRecentMeals,
      });
      const learningPrompt = learningContextToPrompt(learningContext);

      // Generate meal plan using the agent with structured output
      const prompt = `${householdContext}

${learningPrompt}

Generate a complete 7-day meal plan starting from the given week. Return the result as a structured JSON object with a "days" array. Each day should have a "day" field (monday, tuesday, wednesday, thursday, friday, saturday, sunday) and a "meals" array. Each meal should have: type (breakfast, lunch, dinner, snacks), name, description, and ingredients array.`;

      console.log("Prompt length:", prompt.length, "characters");
      console.log("Context being sent to AI...");

      const object = await generateJsonWithRetries({
        modelName: config.model,
        system: getMealPlanningInstructions(),
        prompt: `${prompt}\n\nReturn only valid json with a top-level \"days\" array. No markdown or extra text.`,
      });
      const mealPlan = mealPlanSchema.parse(normalizeMealPlanObject(object));

      // Ensure all days are present
      const DAYS_OF_WEEK: Array<"monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"> = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      
      const generatedDays = new Set(mealPlan.days.map((d: { day: string }) => d.day));
      const days = [...mealPlan.days];
      
      for (const day of DAYS_OF_WEEK) {
        if (!generatedDays.has(day)) {
          days.push({
            day,
            meals: [{
              type: "breakfast",
              name: "Continental breakfast",
              description: "Simple breakfast with bread, butter, and jam",
              ingredients: ["bread", "butter", "jam", "coffee"],
              calories: 300,
              prepTime: 5,
            }],
          });
        }
      }

      // Sort days in correct order
      days.sort((a: { day: string }, b: { day: string }) => DAYS_OF_WEEK.indexOf(a.day as typeof DAYS_OF_WEEK[number]) - DAYS_OF_WEEK.indexOf(b.day as typeof DAYS_OF_WEEK[number]));

      const normalizedDays = days.map((day) => ({
        ...day,
        meals: day.meals.map((meal) => ({
          ...meal,
          ingredients: meal.ingredients.map((ingredient) => normalizeIngredient(ingredient)),
        })),
      }));

      // Save the meal plan
      const mealPlanId = await ctx.runMutation(api.mealPlans.save, {
        householdId: args.householdId,
        weekStart: args.weekStart,
        days: normalizedDays,
        params: args.params || {},
        learningContext,
      });

      return {
        success: true,
        mealPlanId,
        days: normalizedDays,
      };
    } catch (error) {
      console.error("Failed to generate meal plan:", error);
      throw new Error(`Failed to generate meal plan: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});

// Action to regenerate a single meal
export const regenerateMeal = action({
  args: {
    threadId: v.string(),
    mealPlanId: v.id("mealPlans"),
    dayIndex: v.number(),
    mealIndex: v.number(),
  },
  handler: async (ctx: ActionCtx, args: { threadId: string; mealPlanId: Id<"mealPlans">; dayIndex: number; mealIndex: number }): Promise<{ success: boolean; meal: { type: string; name: string; description: string; ingredients: Array<string | { name: string; normalizedName: string; quantity?: number; unit?: string; category?: string }>; calories?: number; prepTime?: number } }> => {
    try {
      const config = getMealAiConfig();
      console.log(`Meal regeneration model config: ${config.provider}:${config.model}`);

      // Get current meal plan
      const mealPlan = await ctx.runQuery(api.mealPlans.get, { id: args.mealPlanId });
      if (!mealPlan) {
        throw new Error("Meal plan not found");
      }

      const currentDay = mealPlan.days[args.dayIndex];
      const currentMeal = currentDay?.meals[args.mealIndex];
      
      if (!currentMeal) {
        throw new Error("Meal not found");
      }

      const household = await ctx.runQuery(api.households.get, { id: mealPlan.householdId });
      if (!household) {
        throw new Error("Household not found");
      }

      const persons = await ctx.runQuery(api.persons.getByHousehold, {
        householdId: mealPlan.householdId,
      });
      const householdContext = buildHouseholdContext({
        household,
        persons,
        params: mealPlan.params,
      });

      const feedbackSignals = await ctx.runQuery(api.feedbackRecords.getLearningSignals, {
        householdId: mealPlan.householdId,
        lookbackDays: 84,
      });
      const mealPlanHistory = await ctx.runQuery(api.mealPlans.getByHousehold, {
        householdId: mealPlan.householdId,
      });
      const avoidRecentMeals = deriveRecentMealAvoidList({
        mealPlans: mealPlanHistory,
        currentWeekStart: mealPlan.weekStart,
      });
      const learningContext = buildLearningContext({
        feedbackSignals,
        avoidRecentMeals,
      });
      const learningPrompt = learningContextToPrompt(learningContext);

      // Regenerate the meal
      const prompt = `${householdContext}

${learningPrompt}

Please regenerate the ${currentMeal.type} meal for ${currentDay.day}. 

Current meal: ${currentMeal.name}
Description: ${currentMeal.description}

Generate a different meal that still respects the household dietary constraints. Return a single meal object with type, name, description, ingredients, and optional calories and prepTime.`;

      void args.threadId;

      const object = await generateJsonWithRetries({
        modelName: config.model,
        system: getMealPlanningInstructions(),
        prompt: `${prompt}\n\nReturn only valid json for a single meal object. No markdown or extra text.`,
      });
      const meal = regeneratedMealSchema.parse(normalizeRegeneratedMealObject(object));
      const normalizedMeal = {
        ...meal,
        ingredients: meal.ingredients.map((ingredient) =>
          typeof ingredient === "string" ? parseIngredientFromText(ingredient) : normalizeIngredient(ingredient)
        ),
      };

      // Update the meal plan
      await ctx.runMutation(api.mealPlans.updateMeal, {
        mealPlanId: args.mealPlanId,
        dayIndex: args.dayIndex,
        mealIndex: args.mealIndex,
        newMeal: normalizedMeal,
      });

      return {
        success: true,
        meal: normalizedMeal,
      };
    } catch (error) {
      console.error("Failed to regenerate meal:", error);
      throw new Error(`Failed to regenerate meal: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});
