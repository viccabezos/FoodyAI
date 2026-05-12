# FoodyAI

FoodyAI is a Next.js + Convex app for household meal planning. It lets you create a household,
manage member dietary profiles, and generate weekly AI meal plans.

## Current MVP State

Implemented now:

- Clerk sign-up, sign-in, and sign-out with protected app routes
- Household creation and update scoped to the signed-in user
- Member create/edit/remove flows
- Dietary profile capture (constraints, likes/dislikes, goals, meal participation)
- Weekly meal plan generation and storage
- Shopping list generation/export and feedback loop capture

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

## Authentication + Convex Setup

Required app environment variables (`.env.local`):

- `NEXT_PUBLIC_CONVEX_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/household`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/household`

Required Convex environment variable:

- `CLERK_JWT_ISSUER_DOMAIN` (for example `https://<your-clerk-subdomain>.clerk.accounts.dev`)

Set Convex env variables with:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-clerk-domain>
```

## AI Provider Setup (Meal Generation)

Meal generation now runs only through OpenRouter.

Non-secret environment variables:

- `MEAL_OPENROUTER_MODEL`: OpenRouter model id for meal generation (default: `openrouter/free`)

Secret keys required:

- OpenRouter: `OPENROUTER_API_KEY`

Convex smoke-test action for configured provider path:

```bash
npx convex run testMealAI:testConfiguredAI '{}'
npx convex run testMealAI:testConfiguredMealPlan '{}'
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

## Local Reset Workflow

For a clean auth retest, use **Reset local data** on `/household` while signed in.
This removes the signed-in user's household, members, meal plans, shopping lists, and feedback records.
