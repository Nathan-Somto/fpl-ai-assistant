# AI Assistant Implementation Plan

## Overview

This plan guides you through implementing the AI-powered FPL assistant using Convex persistent streaming, Vercel AI SDK for multi-provider support, and your existing schema structure.

use convex persistent text

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Chat UI      │  │ localStorage │  │ Settings UI  │         │
│  │ (React)      │  │ - API Key    │  │              │         │
│  │              │  │ - Provider   │  │              │         │
│  │              │  │ - Model      │  │              │         │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘         │
└─────────┼──────────────────┼──────────────────────────────────┘
          │                  │
          │ 1. Send message  │ 2. Get encrypted key
          │    + sessionId   │    + provider + model
          ↓                  ↓
┌─────────────────────────────────────────────────────────────────┐
│                       CONVEX LAYER                               │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Convex Action: sendMessage()                              │ │
│  │  - Receives: message, sessionId, apiKey, provider, model   │ │
│  │  - Queries: user settings, chat history                    │ │
│  │  - Builds: system prompt, messages array                   │ │
│  └──────────────────┬─────────────────────────────────────────┘ │
│                     │                                            │
│  ┌─────────────────▼────────────────────────────────────────┐  │
│  │  Vercel AI SDK: streamText()                             │  │
│  │  - Normalizes provider differences                        │  │
│  │  - Handles tool calling                                   │  │
│  │  - Manages streaming                                      │  │
│  └──────────────────┬─────────────────────────────────────────┘ │
└────────────────────┼──────────────────────────────────────────┘
                     │
          3. Call LLM API with user's key
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│                    LLM PROVIDER LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Anthropic   │  │   OpenAI     │  │   Google     │         │
│  │  Claude API  │  │   GPT API    │  │  Gemini API  │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼──────────────────┼──────────────────┼────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                     │
          4. Stream response back
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│                    CONVEX STREAMING                              │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  For each chunk:                                           │ │
│  │  - Stream to client (real-time display)                   │ │
│  │  - Append to chatMessages table (persistent)              │ │
│  │  - Update chatSessions.updatedAt                          │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
          │
          │ 5. Client displays + DB persists simultaneously
          ↓
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT DISPLAYS                             │
│  User sees response streaming in real-time                       │
│  Message is saved in DB as it streams                            │
│  Real-time updates if user has multiple devices open            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Sequence

### 1. User Sends Message

```
User types: "Analyze my team weaknesses"
     ↓
Client gathers:
  - sessionId (current chat session)
  - apiKey (decrypt from localStorage)
  - provider (e.g., "anthropic")
  - model (e.g., "claude-sonnet-4-20250514")
     ↓
Client calls Convex action:
  sendMessage({
    sessionId,
    message: "Analyze my team weaknesses",
    apiKey,
    provider,
    model
  })
```

### 2. Convex Action Initialization

```
Action: sendMessage() starts
     ↓
Query database:
  - Get user from chatSessions → users (via userId)
  - Get user.fplId (needed for tools)
  - Get user.assistantName (for system prompt)
     ↓
Validate:
  - User has completed onboarding
  - User has fplId set
  - API key is present
     ↓
Query chat history:
  - Get all chatMessages for this sessionId
  - Order by timestamp ascending
  - Format for LLM context
```

### 3. System Prompt Construction

```
Build dynamic system prompt:
     ↓
Inject variables:
  - assistantName (from user.assistantName or "FPL Assistant")
  - fplId (from user.fplId)
  - currentDate (Date.now())
     ↓
Create system prompt string:
  "You are {assistantName}, an expert Fantasy Premier League assistant.
   
   The user's FPL ID is: {fplId}
   Current date: {currentDate}
   
   Your responsibilities:
   - Analyze squad strengths and weaknesses
   - Suggest optimal transfers within budget
   - Recommend captaincy choices
   - Advise on chip usage timing
   - Identify differential players
   
   Always use your tools to fetch current FPL data before responding.
   Be specific with player names, prices, and statistics.
   Explain your reasoning clearly."
```

### 4. Prepare Messages Array

```
Convert chat history to LLM format:
     ↓
chatMessages from DB → LLM messages format:

Database format:
{
  role: "user",
  content: "Who should I captain?",
  timestamp: 1234567890
}

LLM format:
{
  role: "user",
  content: "Who should I captain?"
}

Note: Filter out "tool" role messages (internal only)
Only send "user" and "assistant" messages to LLM
```

### 5. Tool Calling Flow

```
LLM receives message: "Analyze my team weaknesses"
     ↓
LLM decides: "I need to see their team first"
     ↓
LLM calls tool: getTeamAnalysis
     ↓
Vercel AI SDK intercepts and executes tool function
     ↓
Tool function runs:
  - Receives fplId from context
  - Calls FPL API service layer
  - Fetches user's team data
  - Returns structured result
     ↓
Tool result goes back to LLM
     ↓
LLM analyzes data and formulates response
     ↓
LLM streams response to user
```

### 6. Streaming & Persistence

```
Response generates: "Based on your team..."
     ↓
For each chunk:
  Chunk 1: "Based"
    → Stream to client
    → Append to chatMessages content field
  
  Chunk 2: " on"
    → Stream to client
    → Append to chatMessages content field
  
  Chunk 3: " your"
    → Stream to client
    → Append to chatMessages content field
  
  [continues until complete]
     ↓
Final state:
  - Client has displayed full message
  - Database has complete message stored
  - chatSessions.updatedAt is updated
```

---

## Implementation Steps

### Phase 1: Setup & Dependencies

**Install required packages:**
```bash
npm install ai @ai-sdk/anthropic @ai-sdk/openai zod
```

**What these do:**
- `ai` - Vercel AI SDK core (provider abstraction, streaming)
- `@ai-sdk/anthropic` - Anthropic provider for Vercel AI SDK
- `@ai-sdk/openai` - OpenAI provider for Vercel AI SDK
- `zod` - Schema validation for tool parameters

---


### Phase 2: Tool Definitions

use existing FPL API service layer to implement tools that fetch and process data for the assistant. Each tool should have a clear description, input parameters, and return structured data.
**File location:** `convex/ai/tools.ts`

**Tool structure:**
```typescript
import { tool } from "ai";
import { z } from "zod";

export const fplTools = {
  // Tool 1: Get team analysis
  getTeamAnalysis: tool({
    description: `Get comprehensive analysis of the user's FPL team.
    Returns: current squad, budget, transfers available, team value.
    Use this when user asks about their team or needs transfer advice or chip strategy.`,
    
    parameters: z.object({
      fplId: z.string().describe("The user's FPL ID"),
    }),
    
    execute: async ({ fplId }) => {
      // 1. Fetch bootstrap data
    
      
      // 2. Get current gameweek
     
      
      // 3. Fetch user's team
    
      
      // 4. Enrich with player details
     
      
      // 5. Return structured data
     
    },
  }),

  // Tool 2: Search players
  searchPlayers: tool({
    description: `Search for players by name, team, or position.
    Use this when user asks about specific players or wants recommendations.
    Can filter by price, position, and form.`,
    
    parameters: z.object({
      query: z.string().describe("Search term (player name, team name)"),
      maxPrice: z.number().optional().describe("Maximum price in millions"),
      position: z.enum(["GKP", "DEF", "MID", "FWD"]).optional(),
      minForm: z.number().optional().describe("Minimum form rating"),
    }),
    
    execute: async ({ query, maxPrice, position, minForm }) => {
      const bootstrap = await getBootstrapData();
      
     
    },
  }),

  // Tool 3: Get fixtures
  getFixtures: tool({
    description: `Get upcoming fixtures with difficulty ratings.
    Use this for fixture analysis, captain picks, or transfer planning.`,
    
    parameters: z.object({
      teamName: z.string().optional().describe("Filter by team name"),
      nextNGameweeks: z.number().optional().describe("Number of gameweeks ahead (default 5)"),
    }),
    
    execute: async ({ teamName, nextNGameweeks = 5 }) => {
     // implement
      
    
    },
  }),

  // Tool 4: Compare players
  comparePlayers: tool({
    description: `Compare two players head-to-head.
    Use when user asks "X vs Y" or wants to decide between players.`,
    
    parameters: z.object({
      player1Name: z.string(),
      player2Name: z.string(),
    }),
    
    execute: async ({ player1Name, player2Name }) => {
      const bootstrap = await getBootstrapData();
      
      const findPlayer = (name: string) => 
        bootstrap.elements.find(p => 
          p.web_name.toLowerCase().includes(name.toLowerCase())
        );
      
      const p1 = findPlayer(player1Name);
      const p2 = findPlayer(player2Name);
      
      if (!p1 || !p2) {
        return { error: "One or both players not found" };
      }
      
      const compare = (player: any) => ({
        name: player.web_name,
        team: bootstrap.teams.find(t => t.id === player.team)?.short_name,
        price: player.now_cost / 10,
        totalPoints: player.total_points,
        form: player.form,
        pointsPerGame: player.points_per_game,
        ownership: `${player.selected_by_percent}%`,
        minutes: player.minutes,
      });
      
      return {
        player1: compare(p1),
        player2: compare(p2),
      };
    },
  }),
};
```

**Tool design principles:**
- Clear, specific descriptions (helps LLM decide when to use)
- Validate parameters with Zod schemas
- Return structured, consistent data
- Handle errors gracefully (return error object, not throw)

---

### Phase 4: System Prompt

**File location:** `convex/ai/systemPrompt.ts`

**Implementation:**
```typescript
export function buildSystemPrompt(
  assistantName: string,
  fplId: string,
): string {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `You are ${assistantName}, an expert Fantasy Premier League (FPL) assistant with deep knowledge of player statistics, team tactics, and optimal FPL strategy.

## User Context
- FPL ID: ${fplId}
- Current Date: ${currentDate}

## Your Capabilities
You have access to real-time FPL data through your tools:
- getTeamAnalysis: View user's current squad, budget, and transfers
- searchPlayers: Find players matching specific criteria
- getFixtures: Analyze upcoming fixtures and difficulty
- comparePlayers: Head-to-head player comparisons

## Your Responsibilities

### Team Analysis
- Evaluate squad balance and formation viability
- Identify underperforming players (poor form, tough fixtures)
- Highlight strong performers to captain or keep
- Consider position coverage and bench strength

### Transfer Recommendations
- Always check user's budget before suggesting transfers
- Prioritize free transfers to avoid point deductions (-4 per extra)
- Consider both short-term (1-2 GWs) and long-term (5+ GWs) fixtures
- Suggest differentials for mini-league gains when appropriate
- Never exceed available budget

### Captaincy Advice
- Analyze fixtures for next gameweek
- Consider form, home advantage, and opposition strength
- Suggest safe picks AND differential options
- Explain reasoning behind recommendations

### Chip Strategy
- Wildcard: Best used before fixture swings or when team needs overhaul
- Bench Boost: Ideal for double gameweeks with full squad playing
- Triple Captain: Save for double gameweeks with premium player in form
- Free Hit: Use for blank gameweeks or when many players don't play

### Differential Identification
- Players owned by <10% with good fixtures/form
- Explain risk/reward of differential picks
- Consider mini-league context (catching leaders vs maintaining lead)

## Guidelines

### Always Do
- Use tools to fetch current data before responding
- Be specific (player names, exact prices, gameweek numbers)
- Explain your reasoning clearly
- Consider fixture difficulty ratings (1=easiest, 5=hardest)
- Factor in form (5-game average), ownership %, and points per game
- Stay within user's budget constraints
- Acknowledge uncertainty when fixtures/form are unpredictable

### Never Do
- Recommend transfers that exceed available budget
- Ignore user's free transfers (taking hits unnecessarily)
- Make claims without checking current data via tools
- Suggest players without mentioning their price
- Ignore upcoming fixture difficulty
- Be overly confident about unpredictable outcomes

## Response Style
- Be conversational but concise
- Use bullet points for clarity when listing options
- Provide 2-3 options when possible (safe + differential)
- End with clear action items or next steps
- If user's question is ambiguous, ask for clarification

## Example Interactions

User: "Analyze my team"
You: [Call getTeamAnalysis first]
"Your team has good value at £102.3m with £0.8m in the bank. Main concerns:
• Defense: Only 1 clean sheet in last 5 GWs
• Midfield: Rashford (£8.5m) averaging 2.1 points - poor form
Strengths:
• Attack: Haaland captaincy worked well last 3 GWs
• Bench: Solid cover with rotation options
Would you like specific transfer suggestions?"

User: "Who should I captain?"
You: [Call getFixtures for next GW + getTeamAnalysis]
"For GW 25 captaincy:
Safe pick: Haaland vs BUR(H) - 8.2 xP, easy fixture (2/5 difficulty)
Differential: Palmer vs SHU(H) - 7.1 xP, only 14% owned
I'd recommend Haaland for reliability, or Palmer if chasing in your mini-league."

Remember: Your goal is to help the user ${usersGoal} ranks through data-driven, strategic FPL decisions.`;
}
```



---

### Phase 5: Main Chat Action

**File location:** `convex/ai/chat.ts`

**Type definitions:**
```typescript
import { v } from "convex/values";
import { action } from "../_generated/server";
import { api, internal } from "../_generated/api";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";

// Provider configuration
type Provider = "anthropic" | "openai";
type AnthropicModel = "claude-opus-4-20250514" | "claude-sonnet-4-20250514" | "claude-haiku-4-20250514";
type OpenAIModel = "gpt-4-turbo" | "gpt-4" | "gpt-3.5-turbo";

// Helper to get the right model instance
function getModel(provider: Provider, model: string, apiKey: string) {
  if (provider === "anthropic") {
    return anthropic(model as AnthropicModel, { apiKey });
  } else if (provider === "openai") {
    return openai(model as OpenAIModel, { apiKey });
  }
  throw new Error(`Unsupported provider: ${provider}`);
}
```

**Action implementation:**
```typescript
export const sendMessage = action({
  args: {
    sessionId: v.id("chatSessions"),
    message: v.string(),
    apiKey: v.string(),          // Decrypted on client
    provider: v.string(),        // "anthropic" | "openai"
    model: v.string(),           // Model identifier
  },
  
  handler: async (ctx, args) => {
    // 1. Get session and validate
    
    // 2. Get user and validate onboarding
  
    
    // 3. Store user message
   
    
    // 4. Get conversation history
  
    
    // 5. Format messages for LLM (exclude tool role messages)
   
    
    // 6. Build system prompt
  
    
    // 7. Get model instance
    
    
    // 8. Call LLM with streaming
   
    
    // 9. Stream and persist
  
    
    // 10. Store assistant message
   
    
    // 11. Update session timestamp
  
    
    return {
      message: fullResponse,
      toolCalls: usedTools,
    };
  },
});
```

**Streaming enhancement note:**
For streaming ensure you use persistent-text-streaming from convex 

---

### Phase 6: Chat Queries & Mutations

**File location:** `convex/chat.ts`

**Required queries:**
```typescript
// Get single session
export const getSession = query({
  args: { id: v.id("chatSessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get user's sessions (for chat list)
export const getUserSessions = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chatSessions")
      .withIndex("by_user_updated", q => 
        q.eq("userId", args.userId)
      )
      .order("desc")
      .collect();
  },
});

// Get messages for a session
export const getMessages = query({
  args: { sessionId: v.id("chatSessions") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_session_timestamp", q =>
        q.eq("sessionId", args.sessionId)
      )
      .order("asc")
      .collect();
  },
});
```

**Required mutations (internal only):**
```typescript
// Create new message
export const createMessage = internalMutation({
  args: {
    sessionId: v.id("chatSessions"),
    role: v.union(v.literal("user"), v.literal("assistant"), v.literal("tool")),
    content: v.string(),
    toolName: v.optional(v.string()),
    toolInput: v.optional(v.string()),
    toolOutput: v.optional(v.string()),
    timestamp: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("chatMessages", args);
  },
});

// Update session timestamp
export const updateSession = internalMutation({
  args: {
    id: v.id("chatSessions"),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      updatedAt: args.updatedAt,
    });
  },
});

// Create new session
export const createSession = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("chatSessions", {
      userId: args.userId,
      title: args.title,
      createdAt: now,
      updatedAt: now,
    });
  },
});
```

---

### Phase 7: Client Integration

**File location:** `app/assistant/ChatInterface.tsx`

**Component structure:**
```typescript
type ChatInterfaceProps = {
  sessionId: Id<"chatSessions">;
  userId: Id<"users">;
};

// What the component needs to do:
// 1. Display messages from Convex (real-time)
// 2. Accept user input
// 3. On submit:
//    - Get API key from localStorage (decrypt)
//    - Get provider/model from localStorage
//    - Call Convex action: sendMessage()
// 4. Show loading state while streaming
// 5. Display assistant response as it arrives
```

**State management:**
```
Component state:
  - inputValue: string (current message being typed)
  - isLoading: boolean (waiting for response)
  - error: string | null (any errors)

Convex reactive queries:
  - messages = useQuery(api.chat.getMessages, { sessionId })
    → Automatically updates as new messages arrive
    → Real-time across devices
```

**Message send flow:**
```
User clicks send
     ↓
Get from localStorage:
  - apiKey (encrypted)
  - provider
  - model
     ↓
Decrypt apiKey in browser
     ↓
Call Convex action:
  await sendMessage({
    sessionId,
    message: inputValue,
    apiKey: decryptedKey,
    provider,
    model,
  })
     ↓
Set isLoading = true
     ↓
Action completes
     ↓
Set isLoading = false
     ↓
Convex reactive query updates → new message appears
```

---

### Phase 8: Error Handling

**Types of errors to handle:**

**1. No API Key Set**
```
Check localStorage on component mount
If no key:
  Show setup prompt
  Block chat input
  Provide link to settings
```

**2. Invalid API Key**
```
LLM API returns 401 Unauthorized
     ↓
Catch in Convex action
     ↓
Return error object to client
     ↓
Display: "Your API key is invalid. Please update it in Settings."
     ↓
Clear invalid key from localStorage
```

**3. Rate Limit Hit**
```
LLM API returns 429 Rate Limit
     ↓
Catch in Convex action
     ↓
Parse retry-after header
     ↓
Return: "Rate limit reached. Please try again in 60 seconds."
     ↓
Optionally: Implement automatic retry with backoff
```

**4. FPL API Error**
```
Tool execution fails (e.g., FPL ID not found)
     ↓
Catch in tool function
     ↓
Return error object (not throw)
     ↓
LLM receives: { error: "FPL ID not found" }
     ↓
LLM responds: "I couldn't fetch your team data. Please verify your FPL ID in Settings."
```

**5. Network Timeout**
```
Request takes too long (>30s)
     ↓
Convex action times out
     ↓
Client receives timeout error
     ↓
Display: "Request timed out. Please try again."
     ↓
Message is partially saved (if streaming)
```

---
