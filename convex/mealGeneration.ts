import { v } from "convex/values";
import { Agent, createThread } from "@convex-dev/agent";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { components } from "./_generated/api";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { mealPlanSchema, type MealPlan } from "../lib/schemas/mealPlan";
import type { ActionCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

// Define the meal planning agent with Google Gemini (primary)
const mealPlanningAgent = new Agent(components.agent, {
  name: "Meal Planning Agent",
  languageModel: google("gemini-2.0-flash-001"),
  instructions: `You are an expert meal planner. Create personalized weekly meal plans based on household dietary constraints and preferences.

Guidelines:
- Create balanced, nutritious meals
- Respect all dietary constraints (allergies, intolerances, preferences)
- Consider food likes and dislikes
- Account for dietary goals (weight loss, anti-inflammatory, etc.)
- Include realistic, cookable meals with clear ingredients
- Balance effort and variety across the week
- Meals should be family-friendly when possible`,
});

// Alternative agent using OpenAI (backup)
// export function createOpenAIMealPlanningAgent(): Agent {
//   return new Agent(components.agent, {
//     name: "Meal Planning Agent (OpenAI)",
//     languageModel: openai.chat("gpt-4o-mini"),
//     instructions: `You are an expert meal planner. Create personalized weekly meal plans based on household dietary constraints and preferences.

// Guidelines:
// - Create balanced, nutritious meals
// - Respect all dietary constraints (allergies, intolerances, preferences)
// - Consider food likes and dislikes
// - Account for dietary goals (weight loss, anti-inflammatory, etc.)
// - Include realistic, cookable meals with clear ingredients
// - Balance effort and variety across the week
// - Meals should be family-friendly when possible`,
//   });
// }
                   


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
      // Get household data
      const household = await ctx.runQuery(api.households.get, { id: args.householdId });
      if (!household) {
        throw new Error("Household not found");
      }

      // Get all persons in household
      const persons = await ctx.runQuery(api.persons.getByHousehold, { householdId: args.householdId });

      // Build context string
      let context = `Household: ${household.name}\n\nMembers:\n`;
      for (const person of persons) {
        context += `- ${person.name}:\n`;
        if (person.constraints) {
          context += `  Constraints: ${person.constraints}\n`;
        }
        if (person.goals) {
          context += `  Goals: ${person.goals}\n`;
        }
        if (person.preferences.likes.length > 0) {
          context += `  Likes: ${person.preferences.likes.join(", ")}\n`;
        }
        if (person.preferences.dislikes.length > 0) {
          context += `  Dislikes: ${person.preferences.dislikes.join(", ")}\n`;
        }
        const meals = Object.entries(person.mealsConfig)
          .filter(([, enabled]) => enabled)
          .map(([meal]) => meal);
        context += `  Participates in: ${meals.join(", ")}\n`;
      }

      // Add generation parameters
      let paramsContext = "";
      if (args.params) {
        paramsContext = `\nGeneration parameters:\n`;
        if (args.params.budget) paramsContext += `- Budget: ${args.params.budget}\n`;
        if (args.params.effort) paramsContext += `- Effort level: ${args.params.effort}\n`;
        if (args.params.cuisine) paramsContext += `- Cuisine: ${args.params.cuisine}\n`;
      }

      // Generate meal plan using the agent with structured output
      const prompt = `${context}${paramsContext}

Generate a complete 7-day meal plan starting from the given week. Return the result as a structured JSON object with a "days" array. Each day should have a "day" field (monday, tuesday, wednesday, thursday, friday, saturday, sunday) and a "meals" array. Each meal should have: type (breakfast, lunch, dinner, snacks), name, description, and ingredients array.`;

      console.log("Prompt length:", prompt.length, "characters");
      console.log("Context being sent to AI...");

      // Create a proper thread for this meal planning session
      const threadId = await createThread(ctx, components.agent, {});

      const result = await mealPlanningAgent.generateObject(
        ctx,
        { threadId },
        {
          prompt,
          schema: mealPlanSchema,
        }
      );

      // Ensure all days are present
      const DAYS_OF_WEEK: Array<"monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"> = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      
      const generatedDays = new Set(result.object.days.map((d: { day: string }) => d.day));
      const days = [...result.object.days];
      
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

      // Save the meal plan
      const mealPlanId = await ctx.runMutation(api.mealPlans.save, {
        householdId: args.householdId,
        weekStart: args.weekStart,
        days,
        params: args.params || {},
      });

      return {
        success: true,
        mealPlanId,
        days,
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
  handler: async (ctx: ActionCtx, args: { threadId: string; mealPlanId: Id<"mealPlans">; dayIndex: number; mealIndex: number }): Promise<{ success: boolean; meal: { type: string; name: string; description: string; ingredients: string[]; calories?: number; prepTime?: number } }> => {
    try {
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

      // Regenerate the meal
      const prompt = `Please regenerate the ${currentMeal.type} meal for ${currentDay.day}. 

Current meal: ${currentMeal.name}
Description: ${currentMeal.description}

Generate a different meal that still respects the household dietary constraints. Return a single meal object with type, name, description, ingredients, and optional calories and prepTime.`;

      const result = await mealPlanningAgent.generateObject(
        ctx,
        { threadId: args.threadId },
        {
          prompt,
          schema: z.object({
            type: z.string(),
            name: z.string(),
            description: z.string(),
            ingredients: z.array(z.string()),
            calories: z.number().optional(),
            prepTime: z.number().optional(),
          }),
        }
      );

      // Update the meal plan
      await ctx.runMutation(api.mealPlans.updateMeal, {
        mealPlanId: args.mealPlanId,
        dayIndex: args.dayIndex,
        mealIndex: args.mealIndex,
        newMeal: result.object,
      });

      return {
        success: true,
        meal: result.object,
      };
    } catch (error) {
      console.error("Failed to regenerate meal:", error);
      throw new Error(`Failed to regenerate meal: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});
