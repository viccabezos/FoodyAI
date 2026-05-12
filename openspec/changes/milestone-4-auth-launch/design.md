## Context

FoodyAI already supports household setup, meal generation, shopping lists, and feedback in local development, but the data model and routing still assume a single implicit user. `convex/schema.ts` stores a mock `ownerId`, the app shell has no auth provider, and the current landing page advertises that authentication is still pending. Milestone 4 should make the shipped MVP safe to expose to real users without expanding scope into multi-household collaboration or broader product redesign.

## Goals / Non-Goals

- Goals:
  - Add real user authentication with Clerk
  - Make all persisted data reliably scoped to the authenticated household owner
  - Protect app routes and support a clean first-run path for new users
  - Reach a launch-ready baseline for docs, environment setup, and smoke validation
- Non-Goals:
  - Shared households or invitations between multiple authenticated users
  - Payment, subscriptions, or role-based admin workflows
  - Large visual redesign or net-new product capabilities beyond auth and launch hardening

## Decisions

- Decision: Keep the MVP ownership model at one household per authenticated user.
  - Why: This matches the current household-management spec and avoids introducing collaboration rules during launch hardening.
  - Alternatives considered: Multi-user household membership now, which would expand schema, authorization, and UX scope too far for this milestone.

- Decision: Enforce auth at both the Next.js route layer and inside Convex functions.
  - Why: Route protection improves UX, while backend checks prevent direct API misuse or stale client assumptions.
  - Alternatives considered: UI-only guards, which would leave backend data access too trusting.

- Decision: Reset existing mock-owned local data instead of migrating it into Clerk identities.
  - Why: This milestone is about shipping a safe auth baseline quickly, and the board explicitly prefers a clean reset so the full authenticated workflow can be retested end to end.
  - Alternatives considered: Scripted reassignment to the first Clerk user, which adds migration complexity for low-value local-only data.

- Decision: Treat Vercel as the primary launch target for deployment readiness work.
  - Why: The board expects Vercel, so the checklist should optimize for the path most likely to be used rather than staying abstract.
  - Alternatives considered: Hosting-agnostic launch docs, which are broader but less actionable for the next implementation pass.

- Decision: Keep UI polish focused on launch blockers, not aesthetic reinvention.
  - Why: The value of this milestone is safe usage and clear onboarding, not a broad redesign that could destabilize recently shipped features.
  - Alternatives considered: Full brand and navigation overhaul, which would add risk without materially improving launch readiness.

## Risks / Trade-offs

- Existing Convex mutations and queries may rely on client-supplied household ids too loosely.
  - Mitigation: centralize household ownership lookup and apply it consistently before changing page flows.

- Clerk + Convex integration can introduce environment/configuration drift between local, preview, and production.
  - Mitigation: document required variables, add a smoke checklist, and validate the full path before handoff.

- The milestone may grow if UI polish is interpreted too broadly.
  - Mitigation: treat polish as consistency, onboarding clarity, and error-state cleanup only.

## Migration Plan

1. Wire Clerk and Convex auth in a branch without changing feature behavior.
2. Add authenticated user resolution helpers and convert ownership-sensitive Convex functions.
3. Protect routes and add first-run household bootstrap.
4. Reset legacy local data and document the clean-start workflow for auth testing.
5. Run auth-aware smoke testing and finalize Vercel-first launch docs.
