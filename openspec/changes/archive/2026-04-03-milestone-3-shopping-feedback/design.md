## Context
Milestone 3 extends the existing household and meal plan flows with two adjacent capabilities: turning a generated plan into a usable shopping artifact, and capturing outcome data that can improve later plan generation. The current codebase already stores weekly meal plans in Convex and allows direct meal edits, but ingredients are still freeform strings and there is no history model for feedback or exports.

## Goals / Non-Goals

**Goals:**
- Generate a household-scoped shopping list from an existing meal plan
- Support lightweight export options that work before auth and external integrations exist
- Create a page shopping list that manage the exportation options and lists the grocery in a checkable list for the user be able to track  by himself to the market. 
- Capture per-meal and weekly feedback that can be updated later
- Reuse feedback to improve later meal generation prompts and member preferences
- Keep implementation aligned with the current one-household MVP data model

**Non-Goals:**
- Real grocery provider integrations
- Accurate retail pricing or live budget estimates
- Fully automated preference mutation without user-visible traceability
- Cross-household sharing or permission rules beyond current MVP assumptions

## Decisions

**Decision: Derive shopping lists from persisted meal plans instead of AI-only transient output**
- This keeps shopping behavior tied to the editable plan the household actually intends to cook
- It allows regeneration after meal edits without re-running full meal generation

**Decision: Normalize ingredients during Milestone 3 generation/storage updates**
- Milestone 2 stores ingredient strings only, which is too weak for quantity aggregation and exports
- Milestone 3 should introduce a normalized ingredient shape with name, quantity, unit, and optional category metadata
- Existing plan views can still render a readable string from the normalized structure

**Decision: Store explicit feedback records and derive preference signals from them**
- Raw feedback history must remain editable and auditable by the household
- Derived likes/dislikes should be explainable and applied as prompt context, not silent irreversible profile rewrites

**Decision: Keep data ownership household-scoped until Milestone 4 auth lands**
- All new records should reference household and meal plan identifiers
- User-account ownership, sharing, and access control stay out of scope for this milestone

## Risks / Trade-offs

- Ingredient normalization increases schema and UI complexity -> Mitigate with a minimal schema and formatter helpers
- PDF export can sprawl into rendering work -> Mitigate by treating printable output as a lightweight generated document first
- Feedback-derived learning may overfit noisy ratings -> Mitigate with conservative prompt summaries and editable history

## Migration Plan

1. Extend the meal plan ingredient model to support structured shopping list generation
2. Add shopping list storage/queries and export utilities
3. Add meal feedback storage, editing, and history retrieval
4. Update meal generation prompts to include summarized prior feedback signals
5. Validate backward compatibility for existing meal plans or define a regeneration path for legacy plans

## Open Questions

- Should completed shopping lists be regenerated automatically after meal edits, or via an explicit refresh action?
- Should negative feedback update member dislikes automatically after repeated confirmation, or only after explicit user acceptance?
