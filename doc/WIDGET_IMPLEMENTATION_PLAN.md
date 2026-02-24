# Dashboard Widgets Specification - FPL API Only

## Overview
Build an interactive dashboard with customizable widgets showing FPL data. Users can drag-and-drop to arrange widgets, and all data is streamed with proper loading states.
the widgets would come underneath the football pitch component

---

## Technical Requirements

### Framework & Caching
- **Next.js 16+ (App Router)**
- Use Next.js native caching (no Convex caching needed)
- React Server Components for data fetching
- Client Components for interactivity
- use our FPL API client for all data fetching
- we needed caching to avoid hitting FPL API rate limits, but we can rely on Next.js caching and revalidation instead of implementing our own in Convex

### Data Fetching Strategy
```typescript
// Server-side data fetching with Next.js cache
async function getFPLData() {
  'use server'
  const res = await fetch('https://fantasy.premierleague.com/api/bootstrap-static/', {
    next: { 
      revalidate: false, // Cache indefinitely
      tags: ['fpl-data'] // For manual revalidation
    }
  });
  return res.json();
}

// Manual refresh triggered by user
async function refreshFPLData() {
  'use server'
  revalidateTag('fpl-data');
}
```

### Loading States
- Skeleton loaders for each widget type
- Streaming data into page progressively
- Manual refresh button per widget

### Layout Customization
- Drag-and-drop using `@dnd-kit/core`
- Save layout preferences to Convex
- Responsive grid system (3 columns desktop, 1 column mobile)

---

## Widget Types & Data Sources

All widgets use **only FPL API** endpoints:
- `/bootstrap-static/` - Main data source (players, teams, gameweeks)
- `/fixtures/` - Fixture information
- `/entry/{fpl_id}/` - User team data
- `/entry/{fpl_id}/event/{gw}/picks/` - Gameweek picks

---

## Widget 1: Fixture Difficulty Tracker

### Description
Shows upcoming fixtures for all teams in user's squad with difficulty ratings.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // Get teams, current gameweek
GET /fixtures/               // Get all fixtures
GET /entry/{id}/event/{gw}/picks/  // Get user's current team
```

### Data Structure
```typescript
interface FixtureData {
  team: {
    id: number;
    name: string;
    shortName: string;
    code: number; // For badge URL
  };
  fixtures: Array<{
    gameweek: number;
    opponent: string;
    opponentShort: string;
    isHome: boolean;
    difficulty: 1 | 2 | 3 | 4 | 5; // From FPL API
  }>;
}

interface FixtureDifficultyWidget {
  userTeams: FixtureData[]; // Only teams user has players from
  nextNGameweeks: 5;
}
```

### Visual Layout
```
┌─────────────────────────────────────────────────┐
│  Fixture Difficulty (Next 5 GWs)          [↻]  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Arsenal  WHU(H) MCI(A) BHA(H) NEW(A) CHE(H)   │
│           ●●     ●●●●●  ●●     ●●●    ●●●●     │
│                                                  │
│  Liverpool EVE(A) NEW(H) BOU(A) MUN(H) ARS(A)  │
│            ●●     ●●●    ●●●    ●●●●   ●●●●●   │
│                                                  │
│  Man City  TOT(A) BRE(H) ARS(H) LIV(A) CHE(H)  │
│            ●●●●●  ●●     ●●●●●  ●●●●●  ●●●     │
└─────────────────────────────────────────────────┘

Legend: ●(1=easiest) to ●●●●●(5=hardest)
Colors: Green(1-2), Yellow(3), Red(4-5)
```

### Component Structure
```typescript
// Server Component
async function FixtureDifficultyWidget({ fplId }: { fplId: string }) {
  const data = await getFixtureDifficulty(fplId);
  return <FixtureDifficultyClient data={data} />;
}

// Client Component for interactivity
'use client'
function FixtureDifficultyClient({ data }) {
  return (
    <WidgetCard title="Fixture Difficulty" onRefresh={handleRefresh}>
      {data.userTeams.map(team => (
        <FixtureRow key={team.id} team={team} />
      ))}
    </WidgetCard>
  );
}
```

---

## Widget 2: Form & Momentum

### Description
Highlights players in hot/cold form based on last 5 gameweeks performance.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // Has 'form' field (last 5 GW average)
GET /entry/{id}/event/{gw}/picks/  // User's players
```

### Data Structure
```typescript
interface PlayerForm {
  id: number;
  webName: string;
  teamShortName: string;
  form: number; // String in API (e.g., "7.2")
  pointsPerGame: number;
  totalPoints: number;
  last5Gameweeks: number[]; // Individual GW points
  trend: 'rising' | 'falling' | 'stable';
}

interface FormWidget {
  hotPlayers: PlayerForm[]; // form >= 6.0
  coldPlayers: PlayerForm[]; // form <= 3.0
  steadyPlayers: PlayerForm[]; // 3.0 < form < 6.0
}
```

### Visual Layout
```
┌─────────────────────────────────────────┐
│  Form Check                       [↻]  │
├─────────────────────────────────────────┤
│                                          │
│  🔥 Hot Streaks (form ≥ 6.0)            │
│  ┌──────────────────────────────────┐  │
│  │ Salah (LIV)        8.2  📈       │  │
│  │ Last 5: 12-9-8-7-5               │  │
│  └──────────────────────────────────┘  │
│  ┌──────────────────────────────────┐  │
│  │ Haaland (MCI)      9.1  📈       │  │
│  │ Last 5: 15-11-8-9-3              │  │
│  └──────────────────────────────────┘  │
│                                          │
│  ❄️ Cold Streaks (form ≤ 3.0)           │
│  ┌──────────────────────────────────┐  │
│  │ Rashford (MUN)     2.1  📉       │  │
│  │ Last 5: 2-1-3-2-3                │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Component Structure
```typescript
async function FormWidget({ fplId }: { fplId: string }) {
  const data = await getFormData(fplId);
  return <FormWidgetClient data={data} />;
}
```

---

## Widget 3: Captaincy Suggestions

### Description
Recommends captain options based on expected points and fixture difficulty.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // ep_next, ep_this fields
GET /fixtures/?event={next_gw}  // Next gameweek fixtures
GET /entry/{id}/event/{gw}/picks/  // User's squad
```

### Data Structure
```typescript
interface CaptainOption {
  id: number;
  webName: string;
  fullName: string;
  teamShortName: string;
  expectedPoints: number; // ep_next from API
  fixture: {
    opponent: string;
    isHome: boolean;
    difficulty: number;
  };
  ownership: number; // selected_by_percent
  form: number;
  recentPoints: number[]; // Last 3 GWs
  differential: boolean; // ownership < 15%
}

interface CaptaincyWidget {
  topOptions: CaptainOption[]; // Top 5 by expected points
  differentials: CaptainOption[]; // Low ownership, high EP
  userPlayers: CaptainOption[]; // Only from user's squad
}
```

### Visual Layout
```
┌───────────────────────────────────────────────┐
│  Captain Picks (GW 25)              [↻]      │
├───────────────────────────────────────────────┤
│                                                │
│  From Your Squad                               │
│  ┌──────────────────────────────────────────┐ │
│  │ 1. Haaland vs BUR (H)                    │ │
│  │    8.2 xP • 62% owned • ●● difficulty    │ │
│  │    Form: 9.1 | Last 3: 15, 11, 8         │ │
│  └──────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────┐ │
│  │ 2. Salah vs EVE (A)                      │ │
│  │    7.8 xP • 58% owned • ●● difficulty    │ │
│  │    Form: 8.2 | Last 3: 12, 9, 8          │ │
│  └──────────────────────────────────────────┘ │
│                                                │
│  🎯 Differential Options (<20% owned)         │
│  ┌──────────────────────────────────────────┐ │
│  │ Palmer vs SHU (H)                        │ │
│  │ 7.1 xP • 14% owned • ● difficulty        │ │
│  └──────────────────────────────────────────┘ │
└───────────────────────────────────────────────┘
```

---

## Widget 4: Transfer Trends

### Description
Shows most transferred in/out players globally this gameweek.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // transfers_in, transfers_out fields
```

### Data Structure
```typescript
interface TransferTrendPlayer {
  id: number;
  webName: string;
  fullName: string;
  teamShortName: string;
  position: string;
  nowCost: number;
  transfersIn: number;
  transfersOut: number;
  netTransfers: number; // transfers_in - transfers_out
  form: number;
  ownership: number;
  priceChange: number; // If available from history
}

interface TransferTrendsWidget {
  topTransfersIn: TransferTrendPlayer[]; // Top 10
  topTransfersOut: TransferTrendPlayer[]; // Top 10
  risingStars: TransferTrendPlayer[]; // High net, low ownership
}
```

### Visual Layout
```
┌──────────────────────────────────────────┐
│  Transfer Trends (This GW)         [↻]  │
├──────────────────────────────────────────┤
│                                           │
│  📈 Most Transferred In                  │
│  1. Haaland (MCI, FWD) £14.2m            │
│     +428k transfers | 62% owned          │
│                                           │
│  2. Salah (LIV, MID) £12.7m              │
│     +312k transfers | 58% owned          │
│                                           │
│  3. Palmer (CHE, MID) £10.8m             │
│     +287k transfers | 14% owned 🎯       │
│                                           │
│  📉 Most Transferred Out                 │
│  1. Rashford (MUN, MID) £8.5m            │
│     -356k transfers | Form: 2.1          │
│                                           │
│  2. Jesus (ARS, FWD) £8.0m               │
│     -289k transfers | Injured ⚠️         │
└──────────────────────────────────────────┘
```

---

## Widget 5: Team Value Tracker

### Description
Monitors team value, bank, and tracks value changes over time.

### Data Source
```typescript
// Endpoints needed
GET /entry/{id}/              // last_deadline_value, last_deadline_bank
GET /entry/{id}/event/{gw}/picks/  // Current value
```

### Data Structure
```typescript
interface TeamValue {
  totalValue: number; // In £m (value / 10)
  squadValue: number;
  bank: number;
  valueChange: {
    thisWeek: number;
    thisSeason: number;
  };
  highestValuePlayers: Array<{
    webName: string;
    nowCost: number;
    purchasePrice: number;
    profit: number;
  }>;
}
```

### Visual Layout
```
┌────────────────────────────────────────┐
│  Team Value                      [↻]  │
├────────────────────────────────────────┤
│                                         │
│  Total Value      £102.5m              │
│  Squad Value      £102.0m              │
│  In Bank          £0.5m                │
│                                         │
│  Value Change                           │
│  This Week        +£0.2m 📈            │
│  This Season      +£2.5m 📈            │
│                                         │
│  Top Value Players                      │
│  • Salah    £12.7m (+£0.3m profit)    │
│  • Haaland  £14.2m (+£0.1m profit)    │
│  • Palmer   £10.8m (+£0.5m profit) 🌟 │
└────────────────────────────────────────┘
```

---

## Widget 6: Differential Finder

### Description
Identifies low-owned players in good form - potential differentials for mini-leagues.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // All players
GET /fixtures/?event={next_gw}  // Upcoming fixtures
```

### Data Structure
```typescript
interface DifferentialPlayer {
  id: number;
  webName: string;
  fullName: string;
  teamShortName: string;
  position: string;
  nowCost: number;
  ownership: number; // selected_by_percent < 10%
  form: number; // > 5.0
  expectedPoints: number; // ep_next
  nextFixtures: Array<{
    opponent: string;
    difficulty: number;
  }>;
  totalPoints: number;
  differentialScore: number; // Custom calculation
}

interface DifferentialWidget {
  byPosition: {
    GKP: DifferentialPlayer[];
    DEF: DifferentialPlayer[];
    MID: DifferentialPlayer[];
    FWD: DifferentialPlayer[];
  };
  topOverall: DifferentialPlayer[]; // Top 10 across all positions
}
```

### Visual Layout
```
┌─────────────────────────────────────────────┐
│  Differential Finder (<10% owned)    [↻]  │
├─────────────────────────────────────────────┤
│                                              │
│  🎯 Top Differentials                       │
│                                              │
│  [MID] Palmer (CHE) £10.8m                  │
│  8.2% owned • Form: 7.4 • 7.1 xP            │
│  Next: SHU(H), BUR(A), BHA(H)               │
│  ● ● ●●                                      │
│                                              │
│  [FWD] Watkins (AVL) £9.2m                  │
│  6.5% owned • Form: 6.8 • 6.4 xP            │
│  Next: BRE(H), WOL(A), FUL(H)               │
│  ●● ● ●●                                     │
│                                              │
│  [DEF] Dalot (MUN) £5.1m                    │
│  4.2% owned • Form: 5.2 • 4.8 xP            │
│  Next: EVE(H), NEW(A), BOU(H)               │
│  ●● ●●● ●●                                   │
│                                              │
│  Filter: [All] [GKP] [DEF] [MID] [FWD]     │
│  Max Price: [12.0m] ▼                       │
└─────────────────────────────────────────────┘
```

---

## Widget 7: Points Projection

### Description
Projects potential points for next 3-5 gameweeks based on expected points and fixtures.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // ep_next for each player
GET /entry/{id}/event/{gw}/picks/  // Current team
GET /fixtures/               // Upcoming fixtures
```

### Data Structure
```typescript
interface GameweekProjection {
  gameweek: number;
  projectedPoints: number; // Sum of all ep_next from user's 11
  confidence: 'high' | 'medium' | 'low';
  topContributors: Array<{
    webName: string;
    expectedPoints: number;
    fixture: string;
  }>;
  fixtureQuality: 'excellent' | 'good' | 'average' | 'difficult';
}

interface ProjectionWidget {
  nextGameweeks: GameweekProjection[]; // Next 5 GWs
  avgProjection: number;
  bestGameweek: number;
  worstGameweek: number;
}
```

### Visual Layout
```
┌─────────────────────────────────────────┐
│  Points Projection (Next 5 GWs)  [↻]  │
├─────────────────────────────────────────┤
│                                          │
│  ┌─────────────────────────────────┐   │
│  │ GW 25                            │   │
│  │ Projected: 62 pts (High conf.)  │   │
│  │ Fixtures: ●●●●● Excellent        │   │
│  │ Top: Haaland (8.2), Salah (7.8) │   │
│  └─────────────────────────────────┘   │
│                                          │
│  ┌─────────────────────────────────┐   │
│  │ GW 26                            │   │
│  │ Projected: 48 pts (Medium conf.) │   │
│  │ Fixtures: ●●● Average            │   │
│  │ Top: Palmer (7.1), TAA (6.4)    │   │
│  └─────────────────────────────────┘   │
│                                          │
│  ┌─────────────────────────────────┐   │
│  │ GW 27                            │   │
│  │ Projected: 41 pts (Low conf.)    │   │
│  │ Fixtures: ●●●● Difficult         │   │
│  │ Consideration: Use Free Hit?     │   │
│  └─────────────────────────────────┘   │
│                                          │
│  Average Projection: 54 pts/GW          │
└─────────────────────────────────────────┘
```

---

## Widget 8: Chip Advisor

### Description
Recommends optimal timing for using chips (Wildcard, Bench Boost, Triple Captain, Free Hit).
internal logic for this would be provided later
### Data Source
```typescript
// Endpoints needed
GET /entry/{id}/              // chips field (used/available)
GET /bootstrap-static/        // Player data
GET /fixtures/                // All fixtures
```

### Data Structure
```typescript
interface ChipRecommendation {
  chipType: 'wildcard' | 'bench_boost' | 'triple_captain' | 'free_hit';
  status: 'available' | 'used' | 'unavailable';
  recommendedGameweek: number;
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
  conditions: string[];
}

interface ChipAdvisorWidget {
  availableChips: string[];
  recommendations: ChipRecommendation[];
  upcomingDoubleGameweeks: number[];
  upcomingBlankGameweeks: number[];
}
```

### Visual Layout
```
┌────────────────────────────────────────────┐
│  Chip Strategy                       [↻]  │
├────────────────────────────────────────────┤
│                                             │
│  Available Chips: 2/4                      │
│  ☑ Wildcard  ☑ Bench Boost                │
│  ☐ Triple Captain (used GW 12)            │
│  ☐ Free Hit (used GW 18)                  │
│                                             │
│  🎯 Recommendations                        │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ WILDCARD                              │ │
│  │ Best timing: GW 27-28 (High conf.)   │ │
│  │                                        │ │
│  │ Reasoning:                             │ │
│  │ • 6 players in poor form              │ │
│  │ • Team value locked (£2.1m profit)   │ │
│  │ • Good fixtures GW 28-32              │ │
│  │                                        │ │
│  │ Conditions to activate:                │ │
│  │ ✓ 3+ injuries/suspensions             │ │
│  │ ✓ Significant template changes        │ │
│  └───────────────────────────────────────┘ │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ BENCH BOOST                           │ │
│  │ Best timing: GW 35 (Medium conf.)    │ │
│  │                                        │ │
│  │ Reasoning:                             │ │
│  │ • Double gameweek expected            │ │
│  │ • All 15 players have fixtures        │ │
│  │                                        │ │
│  │ ⏳ Wait for DGW confirmation          │ │
│  └───────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

---

## Widget 9: Mini-League Tracker

### Description
Shows position and gap to rivals in mini-leagues.

### Data Source
```typescript
// Endpoints needed
GET /entry/{id}/              // summary_overall_rank
GET /leagues-classic/{league_id}/standings/  // Mini-league data
```

### Data Structure
```typescript
interface MiniLeagueRival {
  entry: number;
  entryName: string;
  playerName: string;
  rank: number;
  lastRank: number;
  total: number;
  pointsGap: number; // Difference from user
}

interface MiniLeagueWidget {
  userPosition: number;
  userPoints: number;
  leagueName: string;
  totalEntries: number;
  rivals: {
    ahead: MiniLeagueRival[]; // 3 above
    behind: MiniLeagueRival[]; // 3 below
  };
  weeklyChange: number; // Positions gained/lost
}
```

### Visual Layout
```
┌─────────────────────────────────────────┐
│  Mini-League: Work League         [↻]  │
├─────────────────────────────────────────┤
│                                          │
│  Your Position: 5th / 24                │
│  Total Points: 1,542                    │
│  This Week: ↑2 positions                │
│                                          │
│  Rivals Ahead                            │
│  ┌────────────────────────────────────┐ │
│  │ 3. John's Team        1,568 (+26)  │ │
│  │ 4. Sarah FC           1,555 (+13)  │ │
│  │ ────────────────────────────────   │ │
│  │ 5. YOU                1,542  ---   │ │
│  │ ────────────────────────────────   │ │
│  │ 6. Mike's XI          1,538 (-4)   │ │
│  │ 7. Best Team          1,521 (-21)  │ │
│  └────────────────────────────────────┘ │
│                                          │
│  Key Differentials vs Top 3:            │
│  • You have: Palmer (they don't)        │
│  • They have: Haaland (you don't) ⚠️   │
└─────────────────────────────────────────┘
```

---

## Widget 10: Price Change Predictor

### Description
Tracks players likely to rise/fall in price based on transfer activity.

### Data Source
```typescript
// Endpoints needed
GET /bootstrap-static/       // transfers_in, transfers_out
// Store historical data in Convex for trend analysis
```

### Data Structure
```typescript
interface PriceChangePrediction {
  playerId: number;
  webName: string;
  teamShortName: string;
  currentPrice: number;
  predictedChange: number; // +0.1 or -0.1
  probability: 'high' | 'medium' | 'low';
  netTransfers: number;
  targetIndex: number; // Custom metric
  timeToChange: string; // "Tonight", "1-2 days", etc.
}

interface PriceChangeWidget {
  risers: PriceChangePrediction[]; // Top 10 likely to rise
  fallers: PriceChangePrediction[]; // Top 10 likely to fall
  yourPlayersAffected: {
    rising: PriceChangePrediction[];
    falling: PriceChangePrediction[];
  };
}
```

### Visual Layout
```
┌─────────────────────────────────────────────┐
│  Price Change Predictor              [↻]   │
├─────────────────────────────────────────────┤
│                                              │
│  📈 Likely to Rise (High probability)       │
│  ┌──────────────────────────────────────┐  │
│  │ Haaland (MCI) £14.2m → £14.3m       │  │
│  │ Net: +428k | Tonight                │  │
│  │ ⭐ In your team                      │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ Palmer (CHE) £10.8m → £10.9m        │  │
│  │ Net: +287k | 1-2 days               │  │
│  └──────────────────────────────────────┘  │
│                                              │
│  📉 Likely to Fall (High probability)       │
│  ┌──────────────────────────────────────┐  │
│  │ Rashford (MUN) £8.5m → £8.4m        │  │
│  │ Net: -356k | Tonight                │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ Jesus (ARS) £8.0m → £7.9m           │  │
│  │ Net: -289k | Tonight                │  │
│  │ ⚠️ In your team - Consider transfer │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

---

## Drag-and-Drop Layout System

### Requirements

```typescript
// Install dependencies
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

// Layout configuration stored in Convex
interface WidgetLayout {
  userId: string;
  widgets: Array<{
    id: string; // Widget identifier
    position: number; // 0, 1, 2, etc.
    size: 'small' | 'medium' | 'large';
    enabled: boolean;
  }>;
}
```

### Grid System

```typescript
// Desktop: 3-column grid
// Tablet: 2-column grid
// Mobile: 1-column stack

const gridSizes = {
  small: 'col-span-1',    // 1/3 width
  medium: 'col-span-2',   // 2/3 width
  large: 'col-span-3',    // Full width
};
```



## Skeleton Loaders



### Widget-Specific Skeletons
- create widget specific skeletons that match the layout of the actual widget.

## Streaming Data Pattern

```typescript
// Server Component with Suspense
import { Suspense } from 'react';

export default function DashboardPage() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Suspense fallback={<FixtureSkeleton />}>
        <FixtureDifficultyWidget fplId={user.fplId} />
      </Suspense>
      
      <Suspense fallback={<WidgetSkeleton />}>
        <FormWidget fplId={user.fplId} />
      </Suspense>
      
      <Suspense fallback={<WidgetSkeleton />}>
        <CaptaincyWidget fplId={user.fplId} />
      </Suspense>
    </div>
  );
}

// Each widget streams independently
async function FixtureDifficultyWidget({ fplId }) {
  const data = await getFixtures(fplId); 
  return <FixtureContent data={data} />;
}
```

---

## Manual Refresh Implementation
- create a server action to revalidate cache tag
- add a refresh button in each widget header that calls this action per widget
## Implementation Checklist

When building each widget:

- [ ] Create server component for data fetching
- [ ] Create client component for interactivity
- [ ] Design widget-specific skeleton loader
- [ ] Implement refresh server action
- [ ] Add drag handle for reordering
- [ ] Add responsive design (mobile/tablet/desktop)
- [ ] Test with real FPL data
- [ ] Add error boundary
- [ ] Document data source and update frequency

---


**All using only FPL API endpoints** - no external dependencies.
