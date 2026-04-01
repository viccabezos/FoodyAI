## 1. Data Model Foundation
- [ ] 1.1 Extend meal plan ingredient data to support normalized name, quantity, unit, and category fields
- [ ] 1.2 Add Convex schema tables for shopping lists and feedback records with household and meal plan references
- [ ] 1.3 Define indexes for shopping lists by household/meal plan and feedback by household/week/member
- [ ] 1.4 Document or implement a compatibility strategy for legacy meal plans that only contain string ingredients

## 2. Shopping List Generation
- [ ] 2.1 Create a server-side generator that derives shopping lists from saved meal plans
- [ ] 2.2 Consolidate duplicate ingredients across meals and normalize category grouping
- [ ] 2.3 Respect household participation and serving counts when aggregating ingredient quantities
- [ ] 2.4 Support regenerating a shopping list after meal plan edits

## 3. Shopping List Delivery
- [ ] 3.1 Add Convex queries/mutations to fetch and refresh shopping lists for a meal plan
- [ ] 3.2 Implement copyable plain-text export
- [ ] 3.3 Implement markdown export grouped by category
- [ ] 3.4 Implement printable export flow for PDF-friendly output

## 4. Feedback Capture
- [ ] 4.1 Add meal-level feedback submission with rating and optional notes
- [ ] 4.2 Add weekly feedback review for a completed plan
- [ ] 4.3 Allow editing previously submitted feedback without losing history integrity
- [ ] 4.4 Add queries for viewing feedback history by week and meal plan

## 5. Learning Loop Integration
- [ ] 5.1 Derive stable preference signals from repeated positive and negative feedback
- [ ] 5.2 Update meal generation prompt-building to include recent feedback summaries and avoid recent repeats
- [ ] 5.3 Surface learned preferences or prompt context clearly enough for future auth/profile work to build on

## 6. UI Flows
- [ ] 6.1 Add shopping list actions and display to the meal plan detail experience
- [ ] 6.2 Add export controls with clear states for refresh, copy, and print/download
- [ ] 6.3 Add per-meal feedback controls in the meal plan UI
- [ ] 6.4 Add a feedback history or weekly review view reachable from meal plans

## 7. Validation
- [ ] 7.1 Validate shopping list aggregation for duplicate ingredients and mixed household participation
- [ ] 7.2 Validate export output formats against representative meal plans
- [ ] 7.3 Validate feedback create/update flows and history retrieval
- [ ] 7.4 Validate that new meal generation uses prior feedback context without breaking existing generation flows
- [ ] 7.5 Run lint, type-check, and any relevant app-level verification for Milestone 3 changes
