import { z } from "zod";

// Schema for individual meal
export const mealSchema = z.object({
  type: z.enum(["breakfast", "lunch", "dinner", "snacks"]),
  name: z.string(),
  description: z.string(),
  ingredients: z.array(z.string()),
  calories: z.number().optional(),
  prepTime: z.number().optional(), // minutes
});

// Schema for a day's meals
export const daySchema = z.object({
  day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
  meals: z.array(mealSchema),
});

// Schema for generation parameters
export const generationParamsSchema = z.object({
  budget: z.enum(["low", "medium", "high"]).optional(),
  effort: z.enum(["quick", "moderate", "elaborate"]).optional(),
  cuisine: z.string().optional(),
});

// Schema for the complete meal plan
export const mealPlanSchema = z.object({
  days: z.array(daySchema),
});

// Type exports
export type Meal = z.infer<typeof mealSchema>;
export type DayPlan = z.infer<typeof daySchema>;
export type GenerationParams = z.infer<typeof generationParamsSchema>;
export type MealPlan = z.infer<typeof mealPlanSchema>;
