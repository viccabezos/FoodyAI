# Change: Milestone 2 - AI Core

## Why
The core value of the meal planning app is AI-generated meal plans that respect dietary constraints. This milestone integrates AI SDK to generate structured weekly meal plans based on household data.

## What Changes
- Install and configure AI SDK
- Create meal plan generation API using LLM
- Design structured output schema for meal plans
- Build meal plan display UI
- Implement meal regeneration (single meal replacement)
- Add ingredient substitution functionality

## Impact
- New capability: meal-generation (MVP)
- New dependencies: AI SDK + chosen provider
- New database table: mealPlans
- Affected code: Convex actions, UI components, types
