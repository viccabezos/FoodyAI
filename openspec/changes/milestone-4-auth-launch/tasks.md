## 1. Authentication Foundation
- [ ] 1.1 Install and configure Clerk for Next.js and Convex with the required environment variables
- [ ] 1.2 Add app-level providers and middleware so auth state is available on all routed experiences
- [ ] 1.3 Replace the current mock user identity assumptions with a shared authenticated user resolution path

## 2. Data Ownership and Access Control
- [ ] 2.1 Update household creation to persist the authenticated Clerk user id as the owner
- [ ] 2.2 Enforce household-scoped reads and writes across households, persons, meal plans, shopping lists, and feedback records
- [ ] 2.3 Document and apply the local reset workflow for data created under the mock owner model

## 3. Signed-In Product Flow
- [ ] 3.1 Convert the home page into a public landing page with sign-in and sign-up entry points
- [ ] 3.2 Add protected-route behavior for household, meal-plan, and other authenticated flows
- [ ] 3.3 Add first-run household bootstrap so a newly authenticated user is guided into creating their first household
- [ ] 3.4 Add account controls for sign out and session recovery states

## 4. UI Polish
- [ ] 4.1 Standardize loading, empty, and error states across the core MVP pages
- [ ] 4.2 Tighten navigation and page affordances so the household, meal-plan, shopping-list, and feedback flows feel like one product
- [ ] 4.3 Refresh copy and metadata for a launch-ready first impression without redesigning the product

## 5. Deployment and Validation
- [ ] 5.1 Document required Clerk, Convex, and app environment variables for preview and production
- [ ] 5.2 Define a rerunnable launch smoke test covering sign-up, sign-in, protected routes, household bootstrap, and meal-plan access
- [ ] 5.3 Run lint, type-check, build, and auth-aware manual verification before handoff
- [ ] 5.4 Capture Vercel deployment checklist items and post-launch verification
