import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  requireAuthenticatedUserId,
  requireOwnedHousehold,
  requireOwnedPerson,
} from './auth';

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    await requireAuthenticatedUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const uploadDietaryPDF = mutation({
  args: {
    personId: v.id("persons"),
    fileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await requireOwnedPerson(ctx, args.personId);
    
    // Update person with the file ID
    await ctx.db.patch(args.personId, {
      constraintsFileId: args.fileId,
    });
    
    return { success: true };
  },
});

export const getPDFUrl = query({
  args: {
    fileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const person = await ctx.db
      .query('persons')
      .withIndex('by_constraints_file', (q) => q.eq('constraintsFileId', args.fileId))
      .first();
    if (!person) {
      throw new Error('File not found or access denied');
    }

    await requireOwnedHousehold(ctx, person.householdId);
    return await ctx.storage.getUrl(args.fileId);
  },
});
