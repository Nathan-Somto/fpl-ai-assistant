# FPL AI Assistant - Product Requirements Document (PRD)

## Product Overview

An AI-powered Fantasy Premier League assistant that provides intelligent team analysis, transfer suggestions, and strategic advice through a conversational interface. Users connect their FPL team and receive personalized recommendations backed by real-time data.
 
 **Notes:** No uneccessary comments in the codebase. Focus on clean, readable code with clear abstractions. Use TypeScript for type safety. Prioritize user experience and performance.
 ---

## Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend | Next.js 16 (App Router) | React framework |
| Styling | Tailwind CSS | Utility-first CSS |
| Authentication | Clerk (Custom UI) | User management |
| Database | Convex | Real-time backend |
| AI | OpenAI + Vercel AI SDK | Agent intelligence |
| FPL Data | Custom service layer | API wrapper with rate limiting |

---

## User Flow

```
Landing Page
    ↓
Sign Up/Login (Custom Clerk UI)
    ↓
FPL ID Connection (One-time setup)
    ↓
Dashboard (Main Hub)
    ├→ Team Visualization (Pitch View)
    ├→ Key Metrics Widgets
    └→ AI Assistant Chat
```

---

## Core Features

### 1. Authentication (Clerk Custom UI)

**Requirements:**
- Custom-designed login/signup screens (no Clerk prebuilt UI)
- Email/password authentication
- Social auth (Google, optional)
- Protected routes
- User session management

**Screens:**
- `/sign-in` - Custom login page
- `/sign-up` - Custom registration page
- `/onboarding` - FPL ID connection

**Data Model (Convex):**
```typescript
users: {
  clerkId: string;
  email: string;
  name: string;
  fplId: string | null;
  onboardingComplete: boolean;
  createdAt: number;
}
```

---

### 2. FPL ID Connection & Onboarding

**Requirements:**
- One user → One FPL ID (immutable after connection)
- Validate FPL ID exists via API
- Fetch and store initial team data
- Cannot access dashboard without valid FPL ID

**Flow:**
1. User enters FPL ID
2. System validates ID via FPL API
3. Fetch team name/manager name for confirmation
4. Store in Convex
5. Redirect to dashboard

**UI:**
```
┌─────────────────────────────────────┐
│  Connect Your FPL Team              │
│                                     │
│  Enter your FPL ID:                 │
│  [__________]  [Verify]             │
│                                     │
│  Where to find your ID:             │
│  └→ fpl.com/entry/YOUR_ID/         │
└─────────────────────────────────────┘
```

---

### 3. Dashboard - Main Hub

**Layout:**
```
┌──────────────────────────────────────────────────┐
│  [Logo]  Dashboard    Assistant    Profile  [🔔] │
├──────────────────────────────────────────────────┤
│                                                   │
│  ┌───────────────┐  ┌──────┐  ┌──────┐          │
│  │  GW Points    │  │ Rank │  │  FTs │          │
│  │     68        │  │ 245K │  │   2  │          │
│  └───────────────┘  └──────┘  └──────┘          │
│                                                   │
│  ┌─────────────────────────────────────────┐    │
│  │         Team View (Pitch)                │    │
│  │                                           │    │
│  │         [GK]                             │    │
│  │                                           │    │
│  │    [DEF] [DEF] [DEF] [DEF] [DEF]        │    │
│  │                                           │    │
│  │    [MID] [MID] [MID] [MID] [MID]        │    │
│  │                                           │    │
│  │         [FWD] [FWD] [FWD]                │    │
│  │                                           │    │
│  │  Bench: [GK] [DEF] [MID] [FWD]          │    │
│  └─────────────────────────────────────────┘    │
│                                                   │
│  ┌──────────────┐  ┌──────────────┐             │
│  │ Team Value   │  │ Bank         │             │
│  │ £102.5m      │  │ £0.5m        │             │
│  └──────────────┘  └──────────────┘             │
└──────────────────────────────────────────────────┘
```

**Metrics Widgets:**

| Widget | Data Point | Source |
|--------|-----------|---------|
| Gameweek Points | Current GW score | FPL API `/entry/{id}/event/{gw}/picks/` |
| Overall Rank | Global ranking | FPL API `/entry/{id}/` |
| Free Transfers | Available FTs | FPL API `/entry/{id}/event/{gw}/picks/` |
| Team Value | Squad total value | Calculated from picks |
| Bank | Remaining budget | FPL API picks data |
| Chips Available | Active chips | FPL API entry data |
| Total Points | Season total | FPL API `/entry/{id}/` |
| Gameweek Rank | GW-specific rank | FPL API entry history |
**Note:** The widgets can  be moved around with drag-and-drop functionality for a customizable dashboard layout.
the team visualization wiil be the centerpiece of the dashboard.
**Team Pitch Visualization:**
- Football pitch layout (4-4-2, 3-5-2, etc.)
- Player cards with:
  - Name
  - Team badge
  - Points (this GW)
  - Price
  - Captain indicator (C)
- Bench below pitch
- Responsive design (stacks on mobile)

---

### 4. AI Assistant

**Interface:**
```
┌─────────────────────────────────────────────────┐
│  FPL AI Assistant                          [⚙️]  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Chat History                                    │
│  ┌────────────────────────────────────────────┐ │
│  │ You: What transfers should I make?        │ │
│  │                                            │ │
│  │ Assistant: Based on your team...          │ │
│  │ • Salah → Son (save 1.5m)                 │ │
│  │ • Watkins → Haaland (fixtures)            │ │
│  └────────────────────────────────────────────┘ │
│                                                  │
│  Sample Questions:                               │
│  • Analyze my team weaknesses                   │
│  • Who should I captain?                        │
│  • Find differential midfielders under 8m       │
│  • Should I use my wildcard now?                │
│                                                  │
│  [Type your message...              ] [Send]    │
└─────────────────────────────────────────────────┘
```

**Features:**
- Persistent chat history (stored in Convex)
- Sample questions as clickable buttons
- Real-time streaming responses
- Tool call visibility (show when fetching data)
- Conversation threading
- Clear chat option

**Data Model (Convex):**
```typescript
conversations: {
  userId: string;
  fplId: string;
  createdAt: number;
  lastMessageAt: number;
}

messages: {
  conversationId: id("conversations");
  role: "user" | "assistant" | "system";
  content: string;
  toolCalls: array<object> | null;
  timestamp: number;
}
```

---

### 5. FPL Data Service Layer

**File Structure:**
```
src/services/fpl/
├── client.ts          # Base API client with rate limiting
├── endpoints.ts       # All FPL API endpoints
├── rate-limiter.ts    # Token bucket implementation
├── cache.ts           # Optional: Redis/memory cache
└── types.ts           # TypeScript interfaces
```

**Rate Limiting Strategy:**
- Token bucket algorithm
- 100 requests per minute (conservative)
- Queue requests when limit hit
- Exponential backoff on errors
- Cache frequently accessed data (bootstrap, fixtures)

**Implementation (`src/services/fpl/rate-limiter.ts`):**
```typescript
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private readonly maxTokens = 100;
  private readonly refillRate = 100 / 60000; // per ms

  async acquire(): Promise<void> {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    this.tokens = Math.min(
      this.maxTokens,
      this.tokens + timePassed * this.refillRate
    );
    this.lastRefill = now;

    if (this.tokens < 1) {
      const waitTime = (1 - this.tokens) / this.refillRate;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return this.acquire();
    }

    this.tokens -= 1;
  }
}
```

**FPL Service (`src/services/fpl/client.ts`):**
```typescript
export class FPLService {
  private rateLimiter = new RateLimiter();
  private baseUrl = 'https://fantasy.premierleague.com/api';

  private async fetch<T>(endpoint: string): Promise<T> {
    await this.rateLimiter.acquire();
    const response = await fetch(`${this.baseUrl}${endpoint}`);
    if (!response.ok) throw new Error(`FPL API error: ${response.status}`);
    return response.json();
  }

  // All endpoint methods...
  async getBootstrapStatic() { ... }
  async getUserTeam(fplId: string) { ... }
  async getUserPicks(fplId: string, gw: number) { ... }
  // etc.
}
```

**Key Endpoints to Implement:**

| Endpoint | Purpose | Cache? |
|----------|---------|--------|
| `/bootstrap-static/` | All players, teams, GWs | Yes (5 min) |
| `/entry/{id}/` | User team info | No |
| `/entry/{id}/event/{gw}/picks/` | GW picks | No |
| `/entry/{id}/history/` | Season history | No |
| `/fixtures/` | All fixtures | Yes (15 min) |
| `/element-summary/{player_id}/` | Player details | Yes (10 min) |
| `/entry/{id}/transfers/` | Transfer history | No |

---

### 6. AI Assistant Tools

**Tools Configuration:**

```typescript
const fplTools = {
  getTeamAnalysis: {
    description: "Get user's complete team with players, budget, transfers",
    parameters: { fplId: string },
  },
  
  searchPlayers: {
    description: "Find players by name, position, team, or price range",
    parameters: { 
      query: string,
      maxPrice?: number,
      position?: "GKP" | "DEF" | "MID" | "FWD",
      minForm?: number,
    },
  },
  
  getFixtures: {
    description: "Analyze upcoming fixtures and difficulty",
    parameters: {
      teamName?: string,
      nextNGameweeks?: number,
    },
  },
  
  comparePlayers: {
    description: "Compare two players' stats and form",
    parameters: {
      player1Name: string,
      player2Name: string,
    },
  },
  
  getPlayerDetails: {
    description: "Deep dive into single player (fixtures, history, ownership)",
    parameters: { playerName: string },
  },
  
  analyzeDifferentials: {
    description: "Find low-ownership players in form",
    parameters: {
      position?: string,
      maxOwnership?: number,
      minPoints?: number,
    },
  },
  
  getChipAdvice: {
    description: "Recommend best time to use chips based on team and fixtures",
    parameters: { chipType?: "wildcard" | "bench_boost" | "triple_captain" | "free_hit" },
  },
};
```

---

## Design System

### Color Palette (Sport Theme)

```css
/* Primary - FPL Purple */
--primary-50: #f5f3ff;
--primary-500: #8b5cf6;
--primary-700: #6d28d9;
--primary-900: #4c1d95;

/* Accent - Pitch Green */
--accent-50: #f0fdf4;
--accent-500: #22c55e;
--accent-700: #15803d;

/* Football Positions */
--goalkeeper: #fbbf24;  /* Amber */
--defender: #3b82f6;    /* Blue */
--midfielder: #10b981;  /* Green */
--forward: #ef4444;     /* Red */

/* Neutrals */
--gray-50: #f9fafb;
--gray-900: #111827;

/* Status */
--success: #22c55e;
--warning: #f59e0b;
--error: #ef4444;
```

### Component Design Principles

1. **Cards**: Rounded corners (8px), subtle shadows, hover states
2. **Typography**: Inter font family, clear hierarchy
3. **Spacing**: 8px grid system (8, 16, 24, 32, 48)
4. **Icons**: Lucide React icons
5. **Animations**: Subtle, 200-300ms transitions

---

## Development Phases

### **Phase 1: Foundation (Week 1)**

**Day 1-2: Project Setup**
- [ ] Initialize Next.js 16 project with TypeScript
- [ ] Install dependencies (Clerk, Convex, Vercel AI SDK, Tailwind, React DnD, Shadcn UI)
- [ ] Set up Convex schema
- [ ] Configure environment variables
- [ ] Set up project structure

```bash
npx create-next-app@latest fpl-ai-assistant --typescript --tailwind --app
cd fpl-ai-assistant
npm install @clerk/nextjs convex @ai-sdk/openai ai zod lucide-react
npx convex dev
```

**Day 3-4: FPL Service Layer**
- [ ] Create `src/services/fpl/` folder structure
- [ ] Implement rate limiter
- [ ] Build FPL API client
- [ ] Create TypeScript types for all endpoints
- [ ] Write unit tests for rate limiting
- [ ] Test all API endpoints

**Day 5-7: Authentication**
- [ ] Set up Clerk in Next.js
- [ ] Build custom sign-in page (`/sign-in`)
- [ ] Build custom sign-up page (`/sign-up`)
- [ ] Create middleware for protected routes(next.js 16 uses the proxy name convention for this)
- [ ] Implement Clerk webhooks → Convex user sync
- [ ] Test authentication flow

---

### **Phase 2: Core Features (Week 2)**

**Day 1-3: Onboarding & FPL Connection**
- [ ] Create `/onboarding` page
- [ ] Build FPL ID input form with validation
- [ ] Convex mutation to store FPL ID
- [ ] Fetch and display team confirmation
- [ ] Handle invalid IDs gracefully
- [ ] Prevent dashboard access without FPL ID

**Day 4-7: Dashboard - Team Visualization**
- [ ] Create dashboard layout
- [ ] Build football pitch component
- [ ] Implement player card component
- [ ] Fetch user's current team from FPL API
- [ ] Map players to pitch positions
- [ ] Add bench visualization
- [ ] Make responsive for mobile

---

### **Phase 3: Dashboard Widgets (Week 3)**

**Day 1-3: Metrics Widgets**
- [ ] Create reusable widget component
- [ ] Build "Gameweek Points" widget
- [ ] Build "Overall Rank" widget
- [ ] Build "Free Transfers" widget
- [ ] Build "Team Value" widget
- [ ] Build "Bank" widget
- [ ] Build "Chips Available" widget
- [ ] Add loading states and error handling

**Day 4-5: Data Fetching**
- [ ] Create Convex queries for dashboard data
- [ ] add a pull to refresh mechanism for the dashboard to allow users to manually refresh their data from the FPL API
- [ ] Cache FPL data in Convex when possible

**Day 6-7: Polish & Responsiveness**
- [ ] Test on mobile/tablet
- [ ] Add skeleton loaders
- [ ] Implement error boundaries
- [ ] Add animations/transitions
- [ ] Refine the UI and make the styling stand out
---

### **Phase 4: AI Assistant (Week 4)**

**Day 1-2: Chat UI**
- [ ] Create `/assistant` page
- [ ] Build chat message component
- [ ] Implement chat history display
- [ ] Add input field and send button
- [ ] Create sample questions UI
- [ ] Add typing indicator

**Day 3-4: Convex Integration**
- [ ] Create conversations schema
- [ ] Create messages schema
- [ ] Build Convex mutations for storing messages
- [ ] Build Convex queries for fetching history
- [ ] Implement real-time message updates

**Day 5-7: AI Agent Integration**
- [ ] Port agent code from prototype to Convex action
- [ ] Connect FPL service to agent tools
- [ ] Implement streaming responses
- [ ] Add tool call visibility in UI
- [ ] Test all agent capabilities
- [ ] Handle errors and edge cases

---

### **Phase 5: Polish & Deploy (Week 5)**

**Day 1-2: Testing**
- [ ] End-to-end testing (authentication → dashboard → assistant)
- [ ] Test with multiple FPL IDs
- [ ] Test error scenarios (invalid FPL ID, API errors)
- [ ] Test rate limiting under load
- [ ] Mobile testing

**Day 3-4: Performance & SEO**
- [ ] Optimize bundle size
- [ ] Add metadata and Open Graph tags
- [ ] Implement loading strategies
- [ ] Add analytics (Vercel Analytics)

**Day 5: Deployment**
- [ ] Deploy Convex production instance
- [ ] Set up Clerk production environment
- [ ] Deploy to Vercel
- [ ] Configure custom domain
- [ ] Set up monitoring (Sentry optional)

---

## File Structure

```
fpl-ai-assistant/
├── convex/
│   ├── schema.ts
│   ├── users.ts
│   ├── conversations.ts
│   ├── messages.ts
│   ├── fpl.ts                    # FPL data queries
│   └── agent.ts                  # AI agent action
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── sign-in/
│   │   │   │   └── page.tsx
│   │   │   └── sign-up/
│   │   │       └── page.tsx
│   │   ├── (protected)/
│   │   │   ├── onboarding/
│   │   │   │   └── page.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   └── assistant/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx              # Landing page
│   │
│   ├── components/
│   │   ├── ui/                   # Shadcn components
│   │   ├── auth/
│   │   │   ├── SignInForm.tsx
│   │   │   └── SignUpForm.tsx
│   │   ├── dashboard/
│   │   │   ├── TeamPitch.tsx
│   │   │   ├── PlayerCard.tsx
│   │   │   ├── MetricWidget.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── assistant/
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── SampleQuestions.tsx
│   │   │   └── ChatHistory.tsx
│   │   └── layout/
│   │       ├── Navbar.tsx
│   │       └── Sidebar.tsx
│   │
│   ├── services/
│   │   └── fpl/
│   │       ├── client.ts
│   │       ├── endpoints.ts
│   │       ├── rate-limiter.ts
│   │       ├── cache.ts
│   │       └── types.ts
│   │
│   ├── lib/
│   │   ├── convex.ts
│   │   └── utils.ts
│   │
│   └── hooks/
│       ├── useFPLData.ts
│       └── useChat.ts
│
├── public/
│   └── pitch-background.svg
│
├── .env.local
├── package.json
└── README.md
```

---

## Environment Variables

```bash
# .env.local

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Convex
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=

# OpenAI
OPENAI_API_KEY=

# FPL (if needed for server-side)
FPL_EMAIL=
FPL_PASSWORD=
```


## Future Enhancements (Post-MVP)

1. **Mini-League Integration**: Compare with rivals
2. **Notifications**: Price changes, injury news
3. **Historical Analysis**: Track decision outcomes
4. **Mobile App**: React Native version
5. **Premium Features**: Advanced analytics, early access

---

Notes: Ignore FPL-AI-Advisor repo and Langraph-tutorial repos