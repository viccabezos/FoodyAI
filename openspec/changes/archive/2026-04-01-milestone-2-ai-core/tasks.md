## 1. AI SDK & Convex Agent Setup
- [x] 1.1 Install AI SDK: `npm install ai`
- [x] 1.2 Install Convex Agent component: `npm install @convex-dev/agent`
- [x] 1.3 Install provider SDKs: `@ai-sdk/openai` and `@ai-sdk/google`
- [x] 1.4 Install peer dependency: `npm install convex-helpers`
- [x] 1.5 Configure Convex Agent component in `convex/convex.config.ts`
- [x] 1.6 Configure environment variables for API keys (OpenAI and/or Google)
- [x] 1.7 Test Convex Agent integration

## 2. Database Schema Updates
- [x] 2.1 Add mealPlans table to schema.ts
- [x] 2.2 Define meal plan structure (week, days, meals, ingredients)
- [x] 2.3 Add indexes for efficient queries (by_household, by_week)
- [x] 2.4 Regenerate Convex types

## 3. AI Generation API (Using Convex Agent Component)
- [x] 3.1 Create Zod schema for structured meal plan output
- [x] 3.2 Define Meal Planning Agent using `@convex-dev/agent`
- [x] 3.3 Configure Agent with OpenAI GPT-4o-mini and Google Gemini support
- [x] 3.4 Create Convex action: generateMealPlan(householdId, weekStart, params) using Agent.generateObject
- [x] 3.5 Build prompt template with household context
- [x] 3.6 Implement error handling and retries
- [x] 3.7 Add validation for AI output

## 4. Meal Plan Storage
- [x] 4.1 Create mutation: saveMealPlan(householdId, weekStart, plan)
- [x] 4.2 Create query: getMealPlan(householdId, weekStart)
- [x] 4.3 Create query: getMealPlansByHousehold(householdId)
- [x] 4.4 Create mutation: deleteMealPlan(id)

## 5. Meal Regeneration
- [x] 5.1 Create action: regenerateMeal(mealPlanId, day, mealType)
- [x] 5.2 Create mutation: updateMealInPlan(mealPlanId, day, mealType, newMeal)
- [x] 5.3 Handle context preservation (don't change other meals)

## 6. Ingredient Substitution
- [x] 6.1 Create action: substituteIngredient(mealPlanId, day, mealType, oldIngredient, newIngredient)
- [x] 6.2 Update meal plan with substituted ingredient
- [x] 6.3 Validate substitution maintains meal integrity

## 7. UI Components
- [x] 7.1 Create MealPlanGenerator component (generation form)
- [x] 7.2 Create MealPlanView component (weekly display)
- [x] 7.3 Create DayView component (single day meals)
- [x] 7.4 Create MealCard component (individual meal display)
- [x] 7.5 Create RegenerateMealButton component
- [x] 7.6 Create IngredientSubstitutor component

## 8. Pages
- [x] 8.1 Create /meal-plan page (list all plans)
- [x] 8.2 Create /meal-plan/new page (generate new plan)
- [x] 8.3 Create /meal-plan/[id] page (view specific plan)

## 9. Integration with Milestone 1
- [x] 9.1 Link from household page to meal plan generation
- [x] 9.2 Pass household context to generation
- [x] 9.3 Display member constraints in generation form

## 10. Testing & Validation
- [x] 10.1 Test meal plan generation with various households
- [x] 10.2 Test regeneration of single meals
- [x] 10.3 Test ingredient substitution
- [x] 10.4 Validate AI output structure
- [x] 10.5 Test error handling (API failures, timeouts)
- [x] 10.6 Run lint and type checks

## 11. Documentation
- [x] 11.1 Update README with AI setup instructions
- [x] 11.2 Document AI provider configuration
- [x] 11.3 Add meal plan generation examples
- [x] 11.4 Document regeneration and substitution features
