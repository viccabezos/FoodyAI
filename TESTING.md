# FoodyAI Manual Testing

This guide covers manual regression checks for the currently shipped MVP flows.

## Prerequisites

- `npx convex dev` running
- `npm run dev` running
- Browser open to `http://localhost:3000/`

## Core Smoke Flow

1. Open `/` and verify the FoodyAI entry page renders.
2. Create an account or sign in.
3. Navigate to `/household`.
4. If no household exists, create one.
5. Add at least one member with constraints/preferences.
6. Navigate to `/meal-plan/new` and generate a meal plan.
7. Verify redirect to the created meal plan detail page.
8. Open `/meal-plan` and verify the new plan appears.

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

- Visit `/household` while signed out and verify redirect to sign-in.
- Visit `/meal-plan/new` without a household and confirm the create-household prompt appears.
- Verify root-page links route to implemented screens.

### Auth and Ownership

- Create data while signed in as User A, then sign out.
- Sign in as User B and verify User A household/member/meal-plan data is not visible.
- Return to User A and verify prior data is still available.
- Use **Reset local data** on `/household` and verify User A data is cleared.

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
npx convex run testMealAI:testConfiguredAI '{}'
npx convex run testMealAI:testConfiguredMealPlan '{}'
```

Verify the returned message includes the expected provider/model snapshot (for example `openrouter:openrouter/free`).

## Known Gaps (Expected)

- PDF upload UX still needs deeper validation coverage.
