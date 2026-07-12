import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ─── Mutations ────────────────────────────────────────────────────────────────

export const createSession = mutation({
  args: {
    clerkId: v.string(),
    title: v.optional(v.string()),
    fplIdSnapshot: v.optional(v.string()),
  },
  handler: async (ctx, { clerkId, title, fplIdSnapshot }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) throw new Error("User not found");

    const now = Date.now();
    return await ctx.db.insert("chatSessions", {
      userId: user._id,
      title: title ?? "New conversation",
      fplIdSnapshot,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const addMessage = mutation({
  args: {
    sessionId: v.id("chatSessions"),
    role: v.union(v.literal("user"), v.literal("assistant"), v.literal("tool")),
    content: v.string(),
  },
  handler: async (ctx, { sessionId, role, content }) => {
    return await ctx.db.insert("chatMessages", {
      sessionId,
      role,
      content,
      timestamp: Date.now(),
    });
  },
});

export const appendToMessage = mutation({
  args: {
    messageId: v.id("chatMessages"),
    chunk: v.string(),
  },
  handler: async (ctx, { messageId, chunk }) => {
    const message = await ctx.db.get(messageId);
    if (!message) throw new Error("Message not found");
    await ctx.db.patch(messageId, { content: message.content + chunk });
    return null;
  },
});

export const touchSession = mutation({
  args: { sessionId: v.id("chatSessions") },
  handler: async (ctx, { sessionId }) => {
    await ctx.db.patch(sessionId, { updatedAt: Date.now() });
  },
});

export const renameSession = mutation({
  args: { sessionId: v.id("chatSessions"), title: v.string() },
  handler: async (ctx, { sessionId, title }) => {
    await ctx.db.patch(sessionId, { title });
  },
});

// ─── Queries ─────────────────────────────────────────────────────────────────

export const getSessionMessages = query({
  args: { sessionId: v.id("chatSessions") },
  handler: async (ctx, { sessionId }) => {
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_session_timestamp", (q) => q.eq("sessionId", sessionId))
      .collect();
  },
});
