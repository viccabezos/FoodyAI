# Change: Milestone 4 - Auth and Launch

## Why
FoodyAI's core planning flows now exist, but the app still runs like a local prototype: routes are public, Convex data ownership uses a mock user id, and there is no launch-ready path for a real signed-in household. Milestone 4 closes that gap so the MVP can be used safely outside a single local dev session.

## What Changes
- Add Clerk authentication to the Next.js app and Convex runtime
- Replace mock ownership assumptions with authenticated household-scoped access control
- Add signed-in routing, first-run household bootstrap, and account entry points
- Reset legacy local dev data instead of migrating mock-owned records into Clerk identities
- Polish the MVP shell and empty/error/loading states so the app is coherent for first-time users
- Define Vercel-first deployment and smoke-test requirements for a production-ready launch pass

## Impact
- Affected specs: auth-system
- Affected code: `app/layout.tsx`, `app/page.tsx`, route guards, shared providers, `convex/schema.ts`, `convex/*.ts`, docs and launch configuration
- New dependencies: Clerk Next.js/Convex auth integration
- Risks: cross-cutting auth checks across all existing household and meal-planning flows plus clear reset handling for legacy local data
