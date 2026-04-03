import { Agent } from "@convex-dev/agent";
import { createOpenAI } from "@ai-sdk/openai";
import { components } from "./_generated/api";

export type MealAiProvider = "openrouter";
export type MealAiConfig = { provider: MealAiProvider; model: string };

const DEFAULT_PROVIDER: MealAiProvider = "openrouter";
const DEFAULT_OPENROUTER_MODEL = "openrouter/free";

const MEAL_PLANNING_INSTRUCTIONS = `You are an expert meal planner. Create personalized weekly meal plans based on household dietary constraints and preferences.

Guidelines:
- Create balanced, nutritious meals
- Respect all dietary constraints (allergies, intolerances, preferences)
- Consider food likes and dislikes
- Account for dietary goals (weight loss, anti-inflammatory, etc.)
- Include realistic, cookable meals with clear ingredients
- Balance effort and variety across the week
- Meals should be family-friendly when possible`;

const openRouter = createOpenAI({
  name: "openrouter",
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

function getModelForProvider(): string {
  return (
    process.env.MEAL_OPENROUTER_MODEL ??
    process.env.OPENROUTER_MODEL ??
    DEFAULT_OPENROUTER_MODEL
  );
}

function getLanguageModel(model: string) {
  return openRouter.chat(model);
}

export function getMealLanguageModel(config: MealAiConfig = getMealAiConfig()) {
  return getLanguageModel(config.model);
}

export function getMealPlanningInstructions(): string {
  return MEAL_PLANNING_INSTRUCTIONS;
}

export function getMealAiConfig(): MealAiConfig {
  return {
    provider: DEFAULT_PROVIDER,
    model: getModelForProvider(),
  };
}

export function createMealPlanningAgent(config: MealAiConfig = getMealAiConfig()): Agent {
  return new Agent(components.agent, {
    name: "Meal Planning Agent",
    languageModel: getLanguageModel(config.model),
    instructions: MEAL_PLANNING_INSTRUCTIONS,
  });
}

export function createConfiguredTestAgent(config: MealAiConfig = getMealAiConfig()): Agent {
  return new Agent(components.agent, {
    name: "Configured Meal AI Test Agent",
    languageModel: getLanguageModel(config.model),
    instructions:
      "You are a helpful assistant that generates short structured meal examples.",
  });
}
