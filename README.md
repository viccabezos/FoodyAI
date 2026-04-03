# FoodyAI

FoodyAI is a Next.js + Convex app for household meal planning. It lets you create a household,
manage member dietary profiles, and generate weekly AI meal plans.

## Current MVP State

Implemented now:

- Household creation and update
- Member create/edit/remove flows
- Dietary profile capture (constraints, likes/dislikes, goals, meal participation)
- Weekly meal plan generation and storage
- Meal-plan list/detail view and single-meal editing

Known gaps:

- Authentication is not integrated yet
- Shopping list and feedback loop are not implemented yet
- Production deployment hardening is still pending

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4
- Convex (database/functions)
- Vercel AI SDK via OpenRouter (`@ai-sdk/openai`)

## Local Setup

Prerequisites:

- Node.js 18+
- npm
- Convex account

Install dependencies:

```bash
npm install
```

Run Convex (in one terminal):

```bash
npx convex dev
```

Run Next.js app (in another terminal):

```bash
npm run dev
```

Open:

- `http://localhost:3000/` for the app entry page
- `http://localhost:3000/household` for household setup

## Quality Checks

```bash
npm run lint
npx tsc --noEmit
```

## AI Provider Setup (Meal Generation)

Meal generation now runs only through OpenRouter.

Non-secret environment variables:

- `MEAL_OPENROUTER_MODEL`: OpenRouter model id for meal generation (default: `openrouter/free`)

Secret keys required:

- OpenRouter: `OPENROUTER_API_KEY`

Convex smoke-test action for configured provider path:

```bash
npx convex run testGoogleAI:testGoogleAI '{}'
npx convex run testGoogleAI:testGoogleMealPlan '{}'
```

Each test response includes the provider/model snapshot so you can verify which path executed.

## Repo Highlights

- `app/` - App Router pages
- `components/` - UI components for household/person/meal-plan flows
- `convex/` - backend functions and schema
- `lib/schemas/` - shared Zod schemas
- `openspec/` - product and change specs

## Testing

Manual test guidance is in `TESTING.md`.
