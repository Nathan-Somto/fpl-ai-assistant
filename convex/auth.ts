import { ConvexError } from "convex/values";

// Custom function to get user ID from Clerk
export async function getCurrentUserId(ctx: any): Promise<string | null> {
  const identity = await ctx.auth.getUserIdentity();
  return identity?.subject ?? null;
}

export async function getCurrentUserOrThrowError(ctx: any): Promise<string> {
  const userId = await getCurrentUserId(ctx);
  if (!userId) {
    throw new ConvexError("User not authenticated");
  }
  return userId;
}