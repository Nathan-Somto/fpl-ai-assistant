import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ─── Queries ─────────────────────────────────────────────────────────────────

export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
  },
});

// ─── Mutations ────────────────────────────────────────────────────────────────

export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      onboardingComplete: false,
      createdAt: Date.now(),
    });
  },
});

// Marks onboarding complete and stores the FPL ID
export const updateUserFplId = mutation({
  args: {
    clerkId: v.string(),
    fplId: v.string(),
  },
  handler: async (ctx, { clerkId, fplId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, {
      fplId,
      onboardingComplete: true,
      updatedAt: Date.now(),
    });
  },
});

// Persists all onboarding-flow answers in one write and marks onboarding complete
export const completeOnboarding = mutation({
  args: {
    clerkId: v.string(),
    fplId: v.optional(v.string()),
    experienceLevel: v.optional(v.string()),
    seasonGoal: v.optional(v.string()),
    focusAreas: v.optional(v.array(v.string())),
    riskProfile: v.optional(v.string()),
    notificationPrefs: v.optional(v.array(v.string())),
    favoriteClub: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const patch: Record<string, unknown> = {
      onboardingComplete: true,
      updatedAt: Date.now(),
    };
    if (args.fplId !== undefined) patch.fplId = args.fplId;
    if (args.experienceLevel !== undefined) patch.experienceLevel = args.experienceLevel;
    if (args.seasonGoal !== undefined) patch.seasonGoal = args.seasonGoal;
    if (args.focusAreas !== undefined) patch.focusAreas = args.focusAreas;
    if (args.riskProfile !== undefined) patch.riskProfile = args.riskProfile;
    if (args.notificationPrefs !== undefined) patch.notificationPrefs = args.notificationPrefs;
    if (args.favoriteClub !== undefined) patch.favoriteClub = args.favoriteClub;

    await ctx.db.patch(user._id, patch);
  },
});

// Update FPL ID without touching onboardingComplete (e.g. from settings)
export const updateFplId = mutation({
  args: {
    clerkId: v.string(),
    fplId: v.string(),
  },
  handler: async (ctx, { clerkId, fplId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, { fplId, updatedAt: Date.now() });
  },
});

// Update profile fields (name, email)
export const updateUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
  },
  handler: async (ctx, { clerkId, email, name }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (email !== undefined) patch.email = email;
    if (name !== undefined) patch.name = name;

    await ctx.db.patch(user._id, patch);
    return user._id;
  },
});

// Update user preferences (assistant name, theme, goals)
export const updatePreferences = mutation({
  args: {
    clerkId: v.string(),
    assistantName: v.optional(v.string()),
    themeId: v.optional(v.string()),
    targetRank: v.optional(v.number()),
    seasonGoal: v.optional(v.string()),
    riskProfile: v.optional(v.string()),
  },
  handler: async (ctx, { clerkId, assistantName, themeId, targetRank, seasonGoal, riskProfile }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (assistantName !== undefined) patch.assistantName = assistantName;
    if (themeId !== undefined) patch.themeId = themeId;
    if (targetRank !== undefined) patch.targetRank = targetRank;
    if (seasonGoal !== undefined) patch.seasonGoal = seasonGoal;
    if (riskProfile !== undefined) patch.riskProfile = riskProfile;

    await ctx.db.patch(user._id, patch);
  },
});

// Hard delete — removes user + all chat sessions + all messages
export const deleteAllUserData = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) return;

    // Delete chat messages for every session owned by this user
    const sessions = await ctx.db
      .query("chatSessions")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .collect();

    for (const session of sessions) {
      const messages = await ctx.db
        .query("chatMessages")
        .withIndex("by_session_id", (q) => q.eq("sessionId", session._id))
        .collect();
      for (const msg of messages) await ctx.db.delete(msg._id);
      await ctx.db.delete(session._id);
    }

    await ctx.db.delete(user._id);
  },
});