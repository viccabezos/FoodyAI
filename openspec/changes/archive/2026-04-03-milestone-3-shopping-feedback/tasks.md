## 1. Data Model Foundation
- [x] 1.1 Extend meal plan ingredient data to support normalized name, quantity, unit, and category fields
- [x] 1.2 Add Convex schema tables for shopping lists and feedback records with household and meal plan references
- [x] 1.3 Define indexes for shopping lists by household/meal plan and feedback by household/week/member
- [x] 1.4 Document or implement a compatibility strategy for legacy meal plans that only contain string ingredients

## 2. Shopping List Generation
- [x] 2.1 Create a server-side generator that derives shopping lists from saved meal plans
- [x] 2.2 Consolidate duplicate ingredients across meals and normalize category grouping
- [x] 2.3 Respect household participation and serving counts when aggregating ingredient quantities
- [x] 2.4 Support regenerating a shopping list after meal plan edits

## 3. Shopping List Delivery
- [x] 3.1 Add Convex queries/mutations to fetch and refresh shopping lists for a meal plan
- [x] 3.2 Implement copyable plain-text export
- [x] 3.3 Implement markdown export grouped by category
- [x] 3.4 Implement printable export flow for PDF-friendly output

## 4. Feedback Capture
- [x] 4.1 Add meal-level feedback submission with rating and optional notes
- [x] 4.2 Add weekly feedback review for a completed plan
- [x] 4.3 Allow editing previously submitted feedback without losing history integrity
- [x] 4.4 Add queries for viewing feedback history by week and meal plan

## 5. Learning Loop Integration
- [x] 5.1 Derive stable preference signals from repeated positive and negative feedback
- [x] 5.2 Update meal generation prompt-building to include recent feedback summaries and avoid recent repeats
- [x] 5.3 Surface learned preferences or prompt context clearly enough for future auth/profile work to build on

## 6. UI Flows
- [x] 6.1 Add shopping list actions and display to the meal plan detail experience
- [x] 6.2 Add export controls with clear states for refresh, copy, and print/download
- [x] 6.3 Add per-meal feedback controls in the meal plan UI
- [x] 6.4 Add a feedback history or weekly review view reachable from meal plans

## 7. Validation
- [x] 7.1 Validate shopping list aggregation for duplicate ingredients and mixed household participation
- [x] 7.2 Validate export output formats against representative meal plans
- [x] 7.3 Validate feedback create/update flows and history retrieval
- [x] 7.4 Validate that new meal generation uses prior feedback context without breaking existing generation flows
- [x] 7.5 Run lint, type-check, and any relevant app-level verification for Milestone 3 changes
