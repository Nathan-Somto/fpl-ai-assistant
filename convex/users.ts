import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new user
export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existingUser) {
      return existingUser._id;
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      fplId: undefined,
      onboardingComplete: false,
      createdAt: Date.now(),
    });

    return userId;
  },
});

// Get user by Clerk ID
export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
  },
});

// Update user FPL ID
export const updateUserFplId = mutation({
  args: {
    clerkId: v.string(),
    fplId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      fplId: args.fplId,
      onboardingComplete: true,
    });
  },
});

// Update user information
export const updateUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const updates: { email?: string; name?: string } = {};
    if (args.email) updates.email = args.email;
    if (args.name) updates.name = args.name;

    await ctx.db.patch(user._id, updates);
    return user._id;
  },
});

// Update user FPL ID only (without marking onboarding complete)
export const updateFplId = mutation({
  args: {
    clerkId: v.string(),
    fplId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, { fplId: args.fplId });
  },
});

// Delete all data for a user (for account deletion)
export const deleteAllUserData = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) return;

    // Delete fplTeams
    const teams = await ctx.db
      .query("fplTeams")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .collect();
    for (const team of teams) {
      await ctx.db.delete(team._id);
    }

    // Delete userPlayers
    const players = await ctx.db
      .query("userPlayers")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .collect();
    for (const player of players) {
      await ctx.db.delete(player._id);
    }

    // Delete chat sessions + messages
    const sessions = await ctx.db
      .query("chatSessions")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .collect();
    for (const session of sessions) {
      const messages = await ctx.db
        .query("chatMessages")
        .withIndex("by_session_id", (q) => q.eq("sessionId", session.sessionId))
        .collect();
      for (const msg of messages) {
        await ctx.db.delete(msg._id);
      }
      await ctx.db.delete(session._id);
    }

    // Delete user record
    await ctx.db.delete(user._id);
  },
});

// Get user with FPL team data
export const getUserWithTeam = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      return null;
    }

    const team = user.fplId ? await ctx.db
      .query("fplTeams")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .first() : null;

    return {
      ...user,
      team,
    };
  },
});