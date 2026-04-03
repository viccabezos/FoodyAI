# FoodyAI Manual Testing

This guide covers manual regression checks for the currently shipped MVP flows.

## Prerequisites

- `npx convex dev` running
- `npm run dev` running
- Browser open to `http://localhost:3000/`

## Core Smoke Flow

1. Open `/` and verify the FoodyAI entry page renders with links to Household and Meal Plans.
2. Navigate to `/household`.
3. If no household exists, create one.
4. Add at least one member with constraints/preferences.
5. Navigate to `/meal-plan/new` and generate a meal plan.
6. Verify redirect to the created meal plan detail page.
7. Open `/meal-plan` and verify the new plan appears.

## Detailed Checks

### Household

- Create a household with a valid name.
- Edit household name and confirm it persists.
- Attempt empty household name and confirm validation prevents submission.

### Members

- Add member with:
  - name
  - constraints
  - likes/dislikes
  - goals
  - meal participation toggles
- Edit member fields and save.
- Remove member and verify the list updates.

### Meal Plans

- Generate a plan from `/meal-plan/new`.
- Confirm generated plan includes days/meals.
- Edit a meal entry and save.
- Delete a plan from the list/detail flow and verify removal.

### Routing and Guardrails

- Visit `/meal-plan/new` without a household and confirm the create-household prompt appears.
- Verify root-page links route to implemented screens.

## Local Quality Gates

Run and verify both commands succeed:

```bash
npm run lint
npx tsc --noEmit
```

## AI Provider Smoke Checks

Before running smoke checks, set provider keys as needed:

- `OPENROUTER_API_KEY` for the OpenRouter path

Provider selection guardrails:

- OpenRouter is always used for meal generation

Run these in the repo root to verify the active meal-generation provider path:

```bash
npx convex run testGoogleAI:testGoogleAI '{}'
npx convex run testGoogleAI:testGoogleMealPlan '{}'
```

Verify the returned message includes the expected provider/model snapshot (for example `openrouter:openrouter/free`).

## Known Gaps (Expected)

- Authentication is not wired yet.
- Shopping list and feedback workflows are planned but not shipped.
- PDF upload UX still needs deeper validation coverage.
