import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { api } from "./_generated/api";
import { streamText } from "ai";
import { getPersonaSystemPrompt } from "./lib/assistantPrompt";
import { buildModelMessages, type StoredMessage } from "./lib/chatMessages";
import { deriveSessionTitle } from "./lib/sessionTitle";
import { getAssistantModel } from "./lib/aiProvider";
import type { Id, Doc } from "./_generated/dataModel";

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

export const deleteSession = mutation({
  args: { sessionId: v.id("chatSessions") },
  handler: async (ctx, { sessionId }) => {
    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_session_id", (q) => q.eq("sessionId", sessionId))
      .collect();
    for (const message of messages) await ctx.db.delete(message._id);
    await ctx.db.delete(sessionId);
  },
});

// ─── Queries ─────────────────────────────────────────────────────────────────

export const listSessions = query({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) return [];

    return await ctx.db
      .query("chatSessions")
      .withIndex("by_user_updated", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const getSessionMessages = query({
  args: { sessionId: v.id("chatSessions") },
  handler: async (ctx, { sessionId }) => {
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_session_timestamp", (q) => q.eq("sessionId", sessionId))
      .collect();
  },
});

// ─── Actions ─────────────────────────────────────────────────────────────────

export const sendMessage = action({
  args: {
    clerkId: v.string(),
    sessionId: v.optional(v.id("chatSessions")),
    message: v.string(),
  },
  returns: v.object({
    sessionId: v.id("chatSessions"),
    assistantMessageId: v.id("chatMessages"),
  }),
  handler: async (
    ctx,
    { clerkId, sessionId, message }
  ): Promise<{ sessionId: Id<"chatSessions">; assistantMessageId: Id<"chatMessages"> }> => {
    const user: Doc<"users"> | null = await ctx.runQuery(api.users.getUserByClerkId, { clerkId });
    if (!user) throw new Error("User not found");

    let resolvedSessionId: Id<"chatSessions"> | undefined = sessionId;
    const isNewSession = resolvedSessionId === undefined;
    if (resolvedSessionId === undefined) {
      resolvedSessionId = await ctx.runMutation(api.chat.createSession, {
        clerkId,
        fplIdSnapshot: user.fplId,
      });
    }
    const sessionIdForRun: Id<"chatSessions"> = resolvedSessionId;

    const priorMessages = isNewSession
      ? []
      : ((await ctx.runQuery(api.chat.getSessionMessages, {
          sessionId: sessionIdForRun,
        })) as StoredMessage[]);

    await ctx.runMutation(api.chat.addMessage, {
      sessionId: sessionIdForRun,
      role: "user",
      content: message,
    });

    if (isNewSession) {
      await ctx.runMutation(api.chat.renameSession, {
        sessionId: sessionIdForRun,
        title: deriveSessionTitle(message),
      });
    }

    const assistantMessageId: Id<"chatMessages"> = await ctx.runMutation(api.chat.addMessage, {
      sessionId: sessionIdForRun,
      role: "assistant",
      content: "",
    });

    const systemPrompt = getPersonaSystemPrompt(user.riskProfile);
    const modelMessages = buildModelMessages(priorMessages, message);

    const result = streamText({
      model: getAssistantModel(),
      system: systemPrompt,
      messages: modelMessages,
    });

    for await (const delta of result.textStream) {
      await ctx.runMutation(api.chat.appendToMessage, {
        messageId: assistantMessageId,
        chunk: delta,
      });
    }

    await ctx.runMutation(api.chat.touchSession, { sessionId: sessionIdForRun });

    return { sessionId: sessionIdForRun, assistantMessageId };
  },
});
