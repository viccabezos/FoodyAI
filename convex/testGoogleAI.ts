import { Agent, createThread } from "@convex-dev/agent";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { components } from "./_generated/api";
import { action } from "./_generated/server";
import type { ActionCtx } from "./_generated/server";

// Create a test agent using Google Gemini
const testGoogleAgent = new Agent(components.agent, {
  name: "Test Google Agent",
  languageModel: google("gemini-3-flash-preview"),
  instructions: "You are a helpful assistant that generates simple test responses.",
});

// Simple test to verify Google AI connection using structured output
export const testGoogleAI = action({
  args: {},
  handler: async (ctx: ActionCtx): Promise<{ success: boolean; message: string; data?: unknown }> => {
    try {
      console.log("Testing Google AI connection...");
      
      // Create a proper thread first
      const threadId = await createThread(ctx, components.agent, {});
      
      const result = await testGoogleAgent.generateObject(
        ctx,
        { threadId },
        {
          prompt: "Generate a simple breakfast meal with name, description, and 3-5 ingredients.",
          schema: z.object({
            name: z.string(),
            description: z.string(),
            ingredients: z.array(z.string()),
          }),
        }
      );

      console.log("Google AI test result:", result.object);

      return {
        success: true,
        message: "Google AI is working!",
        data: result.object,
      };
    } catch (error) {
      console.error("Google AI test failed:", error);
      return {
        success: false,
        message: `Google AI test failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});

// Test generating a mini meal plan with Google AI
export const testGoogleMealPlan = action({
  args: {},
  handler: async (ctx: ActionCtx): Promise<{ success: boolean; message: string; mealPlan?: unknown }> => {
    try {
      console.log("Testing Google AI meal plan generation...");
      
      // Create a proper thread first
      const threadId = await createThread(ctx, components.agent, {});
      
      const result = await testGoogleAgent.generateObject(
        ctx,
        { threadId },
        {
          prompt: `Generate a meal plan for one day (Monday) with breakfast, lunch, and dinner.
          
Constraints:
- Vegetarian meals only
- Quick preparation (under 30 minutes)

Return a structured meal plan with days array containing one day with meals array.`,
          schema: z.object({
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
          }),
        }
      );

      console.log("Google AI meal plan result:", JSON.stringify(result.object, null, 2));

      return {
        success: true,
        message: "Google AI meal plan generation is working!",
        mealPlan: result.object,
      };
    } catch (error) {
      console.error("Google AI meal plan test failed:", error);
      return {
        success: false,
        message: `Google AI meal plan test failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  },
});
