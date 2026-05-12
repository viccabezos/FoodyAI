import type { Id } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';

type AuthCtx = QueryCtx | MutationCtx;

export async function requireAuthenticatedUserId(ctx: AuthCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error('Authentication required');
  }

  return identity.subject;
}

export async function getMyHousehold(ctx: AuthCtx) {
  const userId = await requireAuthenticatedUserId(ctx);
  return await ctx.db
    .query('households')
    .withIndex('by_owner', (q) => q.eq('ownerId', userId))
    .first();
}

export async function requireOwnedHousehold(
  ctx: AuthCtx,
  householdId: Id<'households'>
) {
  const userId = await requireAuthenticatedUserId(ctx);
  const household = await ctx.db.get(householdId);
  if (!household || household.ownerId !== userId) {
    throw new Error('Household not found or access denied');
  }

  return household;
}

export async function requireOwnedPerson(ctx: AuthCtx, personId: Id<'persons'>) {
  const person = await ctx.db.get(personId);
  if (!person) {
    throw new Error('Person not found');
  }

  await requireOwnedHousehold(ctx, person.householdId);
  return person;
}

export async function requireOwnedMealPlan(ctx: AuthCtx, mealPlanId: Id<'mealPlans'>) {
  const mealPlan = await ctx.db.get(mealPlanId);
  if (!mealPlan) {
    throw new Error('Meal plan not found');
  }

  await requireOwnedHousehold(ctx, mealPlan.householdId);
  return mealPlan;
}
