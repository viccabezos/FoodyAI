# Change: Milestone 3 - Shopping and Feedback

## Why
Milestone 2 can generate and edit meal plans, but users still need a practical way to shop from those plans and capture real-world feedback. This milestone turns generated plans into actionable shopping lists and closes the learning loop so future generations improve over time.

## What Changes
- Add shopping list generation from saved meal plans with duplicate consolidation and household-aware scaling
- Add shopping list export flows for copy/paste, markdown sharing, and printable output
- Add meal-level and weekly feedback capture with editable notes and simple ratings
- Feed confirmed feedback signals into future meal generation without waiting for Milestone 4 auth work
- Keep all Milestone 3 data scoped to the current household model so auth can layer ownership on later

## Impact
- Affected specs: shopping-list, feedback-loop
- Affected code: `convex/schema.ts`, `convex/mealPlans.ts`, `convex/mealGeneration.ts`, `components/mealPlan/*`, `app/meal-plan/*`
- New data models: shopping lists, meal feedback, derived preference signals
- Dependencies: builds on Milestone 2 meal plan storage and current household/member preference fields
