import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),

    fplId: v.optional(v.string()),
    onboardingComplete: v.boolean(),

   
    assistantName: v.optional(v.string()),      
    themeId: v.optional(v.string()),            

    targetRank: v.optional(v.number()),
    seasonGoal: v.optional(v.string()),

    // Onboarding personalization — see doc/REDESIGN_STRATEGY.md §5
    experienceLevel: v.optional(v.string()),
    focusAreas: v.optional(v.array(v.string())),
    riskProfile: v.optional(v.string()),
    notificationPrefs: v.optional(v.array(v.string())),
    favoriteClub: v.optional(v.number()),

    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_clerk_id", ["clerkId"]),

  chatSessions: defineTable({
    userId: v.id("users"),
    title: v.string(),
    fplIdSnapshot: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user_id", ["userId"])
    .index("by_user_updated", ["userId", "updatedAt"]),

  chatMessages: defineTable({
    sessionId: v.id("chatSessions"),           
    role: v.union(
      v.literal("user"),
      v.literal("assistant"),
      v.literal("tool"),                        
    ),
    content: v.string(),
    // optional structured metadata
    toolName: v.optional(v.string()),           
    toolInput: v.optional(v.string()),          
    toolOutput: v.optional(v.string()),         
    tokenCount: v.optional(v.number()),         
    timestamp: v.number(),
  })
    .index("by_session_id", ["sessionId"])
    .index("by_session_timestamp", ["sessionId", "timestamp"]),
});