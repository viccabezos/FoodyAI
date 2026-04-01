# meal-generation Specification

## Purpose
TBD - created by archiving change milestone-2-ai-core. Update Purpose after archive.
## Requirements
### Requirement: Generate Weekly Meal Plan
The system SHALL generate a complete weekly meal plan using AI based on household constraints and preferences.

#### Scenario: Generate plan for multi-person household
- **GIVEN** a household with multiple members having different constraints
- **WHEN** the user requests a meal plan for a specific week
- **THEN** the AI generates a plan respecting all constraints with common meals where possible

#### Scenario: Configure generation parameters
- **GIVEN** a household ready for meal plan generation
- **WHEN** the user specifies budget, effort level, and external meals
- **THEN** these parameters guide the AI generation

#### Scenario: Handle different meal configurations
- **GIVEN** household members with different meal participation settings
- **WHEN** generating the meal plan
- **THEN** individual meals are generated per person when needed (e.g., different breakfasts)

### Requirement: Structured Meal Plan Output
The system SHALL produce structured, parseable meal plan data.

#### Scenario: Generate structured weekly plan
- **GIVEN** AI has generated a meal plan
- **WHEN** the generation completes
- **THEN** the output follows a defined schema with days, meals, ingredients, and metadata

#### Scenario: Store plan in database
- **GIVEN** a successfully generated meal plan
- **WHEN** the user confirms or auto-save occurs
- **THEN** the plan is stored in Convex with reference to household and week

### Requirement: Regenerate Specific Meals
The system SHALL allow regenerating individual meals without affecting the entire plan.

#### Scenario: Regenerate single meal
- **GIVEN** an existing meal plan with a meal the user dislikes
- **WHEN** the user requests regeneration of that specific meal
- **THEN** only that meal is regenerated while preserving the rest of the plan

#### Scenario: Replace specific ingredient
- **GIVEN** a meal with an unwanted ingredient
- **WHEN** the user requests an ingredient substitution
- **THEN** the meal is adjusted with a suitable replacement

### Requirement: View Meal Plan
The system SHALL display the generated meal plan in a clear, organized manner.

#### Scenario: Display weekly overview
- **GIVEN** a generated meal plan exists
- **WHEN** the user views the plan
- **THEN** they see all days of the week with breakfast, lunch, dinner, and snacks

#### Scenario: Show meal details
- **GIVEN** a meal in the plan
- **WHEN** the user clicks for details
- **THEN** they see ingredients, estimated prep time, and nutritional context

