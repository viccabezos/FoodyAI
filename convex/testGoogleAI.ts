import { createThread } from "@convex-dev/agent";
import { z } from "zod";
import { components } from "./_generated/api";
import { action } from "./_generated/server";
import { createConfiguredTestAgent, getMealAiConfig } from "./aiProvider";
import type { ActionCtx } from "./_generated/server";

function createConfigSnapshot(): string {
  const config = getMealAiConfig();
  return `${config.provider}:${config.model}`;
}

// Simple test to verify the configured AI provider path using structured output
export const testGoogleAI = action({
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
          prompt: "Generate a simple breakfast meal with name, description, and 3-5 ingredients.",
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
export const testGoogleMealPlan = action({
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

Return a structured meal plan with days array containing one day with meals array.`,
          output: "no-schema",
        }
      );

      console.log("Configured AI raw meal plan result:", result.object);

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
      }).parse(result.object);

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
