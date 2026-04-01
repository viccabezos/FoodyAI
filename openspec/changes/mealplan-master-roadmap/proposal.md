# Change: Meal Planning App - Master Roadmap

## Why
Planifier les repas avec des contraintes alimentaires est fastidieux. Les solutions existantes sont trop génériques ou demandent une configuration manuelle excessive. Cette application vise à générer des plans de repas personnalisés via IA en tenant compte des contraintes de chaque membre du foyer.

## What Changes
- **MVP (V1.0) Scope:**
  - Gestion du foyer avec multi-personnes
  - Upload PDF de contraintes alimentaires
  - Génération IA de plans de repas hebdomadaires
  - Liste de courses consolidée et exportable
  - Système de feedback pour apprentissage
  - Authentification utilisateur (Clerk)
  
- **V2/Future Scope:**
  - Recettes détaillées avec instructions
  - Intégration courses en ligne (Leclerc, Carrefour)
  - Mode batch cooking avec planning de prep
  - Suggestions basées sur les promos
  - Partage de plans entre foyers
  - Historique complet et analytics
  - Scan de tickets de caisse

## Impact
- New capabilities: household-management, meal-generation, shopping-list, feedback-loop, auth-system
- Future capabilities: recipe-management, integrations, history-analytics
- Tech stack: Next.js + Convex + AI SDK + Clerk
- Affected code: Full application architecture

## Roadmap Structure

### Milestone 1: Foundation (Week 1) ✅ COMPLETE
**Focus:** Convex setup, household management, PDF upload
**Capabilities:** household-management (MVP)
**Deliverable:** Create household, add members, upload dietary constraints
**Status:** All features implemented and tested. Household CRUD, member management, PDF upload with view/download functionality working.

### Milestone 2: AI Core (Week 2) ✅ COMPLETE
**Focus:** AI SDK integration, meal plan generation
**Capabilities:** meal-generation (MVP)
**Deliverable:** Generate weekly meal plans with structured output
**Status:** AI SDK integrated with OpenAI GPT-4o-mini. Meal plan generation working with household context, dietary constraints, and preferences. UI includes generation form, weekly view with day selector, meal editing, and ingredient substitution.

### Milestone 3: Shopping & Feedback (Week 3)
**Focus:** Shopping lists, user feedback, learning loop
**Capabilities:** shopping-list (MVP), feedback-loop (MVP)
**Deliverable:** Export shopping lists, rate meals, improve future plans

### Milestone 4: Auth & Launch (Week 4)
**Focus:** Authentication, UI polish, deployment
**Capabilities:** auth-system (MVP)
**Deliverable:** Secure app with user accounts, production ready

### Milestone 5+: V2 Features (Post-MVP)
**Focus:** Advanced features and integrations
**Capabilities:** recipe-management, integrations, history-analytics (V2)
**Deliverable:** Rich feature set for power users
