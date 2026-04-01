import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const uploadDietaryPDF = mutation({
  args: {
    personId: v.id("persons"),
    fileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const person = await ctx.db.get(args.personId);
    if (!person) {
      throw new Error("Person not found");
    }
    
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
    return await ctx.storage.getUrl(args.fileId);
  },
});
