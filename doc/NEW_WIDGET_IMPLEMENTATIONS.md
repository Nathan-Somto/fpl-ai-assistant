# Chip Usage & Additional Widget Requirements

---

## 1. Getting User's Chip Usage from FPL API

### API Endpoint

```typescript
GET /entry/{fpl_id}/
```

### Response Structure

```typescript
interface UserEntry {
  // ... other fields
  chips: Array<{
    name: string;  // "wildcard", "bboost", "3xc", "freehit"
    time: string;  // ISO timestamp when played
    event: number; // Gameweek number
  }>;
}
```

### Example Response

```json
{
  "id": 123456,
  "player_first_name": "John",
  "player_last_name": "Doe",
  "chips": [
    {
      "name": "wildcard",
      "time": "2024-10-15T18:30:00Z",
      "event": 8
    },
    {
      "name": "3xc",
      "time": "2024-12-01T14:00:00Z",
      "event": 14
    }
  ]
}
```

### Chip Name Mapping

```typescript
const CHIP_NAMES = {
  'wildcard': 'Wildcard',
  'bboost': 'Bench Boost',
  '3xc': 'Triple Captain',
  'freehit': 'Free Hit',
};

const CHIP_LIMITS = {
  'wildcard': 2,  // Can use twice per season
  'bboost': 1,
  '3xc': 1,
  'freehit': 1,
};
```

### Implementation

```typescript
// services/fpl/client.ts
async function getUserChipUsage(fplId: string) {
  const response = await this.fetch<UserEntry>(`/entry/${fplId}/`);
  
  const chipStatus = {
    wildcard: {
      total: 2,
      used: response.chips.filter(c => c.name === 'wildcard').length,
      usedIn: response.chips
        .filter(c => c.name === 'wildcard')
        .map(c => c.event),
      available: 2 - response.chips.filter(c => c.name === 'wildcard').length,
    },
    benchBoost: {
      total: 1,
      used: response.chips.filter(c => c.name === 'bboost').length,
      usedIn: response.chips.find(c => c.name === 'bboost')?.event || null,
      available: response.chips.some(c => c.name === 'bboost') ? 0 : 1,
    },
    tripleCaptain: {
      total: 1,
      used: response.chips.filter(c => c.name === '3xc').length,
      usedIn: response.chips.find(c => c.name === '3xc')?.event || null,
      available: response.chips.some(c => c.name === '3xc') ? 0 : 1,
    },
    freeHit: {
      total: 1,
      used: response.chips.filter(c => c.name === 'freehit').length,
      usedIn: response.chips.find(c => c.name === 'freehit')?.event || null,
      available: response.chips.some(c => c.name === 'freehit') ? 0 : 1,
    },
  };
  
  return chipStatus;
}
```

### Updated Chip Advisor Logic

```typescript
async function getChipRecommendations(fplId: string, currentGW: number) {
  const chipStatus = await getUserChipUsage(fplId);
  const recommendations = [];
  
  // Only analyze chips that are still available
  if (chipStatus.wildcard.available > 0) {
    recommendations.push(await analyzeWildcardTiming(fplId, currentGW));
  }
  
  if (chipStatus.benchBoost.available > 0) {
    recommendations.push(await analyzeBenchBoostTiming(fplId, currentGW));
  }
  
  if (chipStatus.tripleCaptain.available > 0) {
    recommendations.push(await analyzeTripleCaptainTiming(fplId, currentGW));
  }
  
  if (chipStatus.freeHit.available > 0) {
    recommendations.push(await analyzeFreeHitTiming(fplId, currentGW));
  }
  
  return {
    chipStatus,
    recommendations,
  };
}
```

---

## 2. Best Players to Buy Widget

### Widget Requirements

**Purpose:** Identify top transfer targets based on form, fixtures, value, and ownership.

### Data Sources (FPL API Only)

```typescript
GET /bootstrap-static/    // All player data
GET /fixtures/            // Upcoming fixtures
```

### Data Structure

```typescript
interface BestPlayerToBuy {
  id: number;
  webName: string;
  fullName: string;
  teamShortName: string;
  position: 'GKP' | 'DEF' | 'MID' | 'FWD';
  nowCost: number;
  form: number;
  pointsPerGame: number;
  selectedBy: number; // Ownership %
  transfersIn: number;
  expectedPoints: number; // ep_next
  fixtureQuality: {
    next3: number; // Avg difficulty 1-5
    next5: number;
  };
  valueScore: number; // Custom metric
  trend: 'rising' | 'stable' | 'falling';
  reasoning: string[];
}

interface BestPlayersToBuyWidget {
  byPosition: {
    GKP: BestPlayerToBuy[];
    DEF: BestPlayerToBuy[];
    MID: BestPlayerToBuy[];
    FWD: BestPlayerToBuy[];
  };
  topOverall: BestPlayerToBuy[]; // Top 10 across all positions
  filters: {
    maxPrice?: number;
    minForm?: number;
    maxOwnership?: number;
  };
}
```

### Scoring Algorithm

```typescript
async function calculateBestPlayersToBuy(
  maxPrice?: number,
  position?: string
): Promise<BestPlayerToBuy[]> {
  const bootstrap = await getBootstrapStatic();
  const fixtures = await getFixtures();
  const currentGW = bootstrap.events.find(e => e.is_current)?.id || 1;
  
  // Filter players
  let players = bootstrap.elements.filter(player => {
    const price = player.now_cost / 10;
    const matchesPrice = !maxPrice || price <= maxPrice;
    const matchesPosition = !position || 
      getPositionName(player.element_type, bootstrap) === position;
    const isAvailable = player.chance_of_playing_next_round === null || 
      player.chance_of_playing_next_round >= 75;
    const hasPlaytime = player.minutes >= 500; // Played decent minutes
    
    return matchesPrice && matchesPosition && isAvailable && hasPlaytime;
  });
  
  // Calculate scores for each player
  const scoredPlayers = players.map(player => {
    const team = bootstrap.teams.find(t => t.id === player.team);
    
    // 1. Form score (0-30 points)
    const formScore = Math.min(parseFloat(player.form) * 3, 30);
    
    // 2. Fixture difficulty (0-25 points)
    const fixtureScore = calculateFixtureScore(player.team, fixtures, currentGW);
    
    // 3. Value score (0-20 points)
    // Points per million: total_points / (now_cost / 10)
    const pointsPerMillion = player.total_points / (player.now_cost / 10);
    const valueScore = Math.min(pointsPerMillion / 2, 20);
    
    // 4. Expected points (0-15 points)
    const epScore = Math.min(parseFloat(player.ep_next || '0') * 2, 15);
    
    // 5. Ownership differential (0-10 points)
    // Reward low ownership (differentials)
    const ownership = parseFloat(player.selected_by_percent);
    const ownershipScore = ownership < 10 ? 10 : 
                          ownership < 20 ? 5 : 0;
    
    // Total score
    const totalScore = formScore + fixtureScore + valueScore + epScore + ownershipScore;
    
    // Generate reasoning
    const reasoning = [];
    if (parseFloat(player.form) >= 7.0) {
      reasoning.push(`Excellent form (${player.form})`);
    }
    if (fixtureScore >= 20) {
      reasoning.push('Favorable upcoming fixtures');
    }
    if (pointsPerMillion >= 30) {
      reasoning.push(`Great value (${pointsPerMillion.toFixed(1)} pts/£m)`);
    }
    if (ownership < 10) {
      reasoning.push(`Differential (${ownership}% owned)`);
    }
    if (player.transfers_in >= 100000) {
      reasoning.push('High transfer demand');
    }
    
    return {
      id: player.id,
      webName: player.web_name,
      fullName: `${player.first_name} ${player.second_name}`,
      teamShortName: team?.short_name || '',
      position: getPositionName(player.element_type, bootstrap),
      nowCost: player.now_cost / 10,
      form: parseFloat(player.form),
      pointsPerGame: parseFloat(player.points_per_game),
      selectedBy: ownership,
      transfersIn: player.transfers_in,
      expectedPoints: parseFloat(player.ep_next || '0'),
      fixtureQuality: calculateFixtureQuality(player.team, fixtures, currentGW),
      valueScore: totalScore,
      trend: determineTrend(player),
      reasoning,
    };
  });
  
  // Sort by total score
  return scoredPlayers
    .sort((a, b) => b.valueScore - a.valueScore)
    .slice(0, 50); // Top 50 players
}

function calculateFixtureScore(teamId: number, fixtures: any[], currentGW: number) {
  const teamFixtures = fixtures
    .filter(f => 
      (f.team_h === teamId || f.team_a === teamId) &&
      f.event >= currentGW &&
      f.event < currentGW + 5
    )
    .slice(0, 5);
  
  if (teamFixtures.length === 0) return 0;
  
  const avgDifficulty = teamFixtures.reduce((sum, f) => {
    const diff = f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty;
    return sum + diff;
  }, 0) / teamFixtures.length;
  
  // Lower difficulty = higher score
  // Difficulty 1 = 25 points, Difficulty 5 = 5 points
  return Math.max(0, 30 - (avgDifficulty * 5));
}

function calculateFixtureQuality(teamId: number, fixtures: any[], currentGW: number) {
  const next3 = fixtures
    .filter(f => 
      (f.team_h === teamId || f.team_a === teamId) &&
      f.event >= currentGW &&
      f.event < currentGW + 3
    )
    .slice(0, 3);
  
  const next5 = fixtures
    .filter(f => 
      (f.team_h === teamId || f.team_a === teamId) &&
      f.event >= currentGW &&
      f.event < currentGW + 5
    )
    .slice(0, 5);
  
  const avgDiff3 = next3.length > 0
    ? next3.reduce((sum, f) => sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty), 0) / next3.length
    : 3;
  
  const avgDiff5 = next5.length > 0
    ? next5.reduce((sum, f) => sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty), 0) / next5.length
    : 3;
  
  return {
    next3: avgDiff3,
    next5: avgDiff5,
  };
}

function determineTrend(player: any): 'rising' | 'stable' | 'falling' {
  const netTransfers = player.transfers_in - player.transfers_out;
  
  if (netTransfers > 50000) return 'rising';
  if (netTransfers < -50000) return 'falling';
  return 'stable';
}

function getPositionName(elementType: number, bootstrap: any): string {
  const position = bootstrap.element_types.find((t: any) => t.id === elementType);
  return position?.singular_name_short || 'Unknown';
}
```

### Visual Layout

```
┌──────────────────────────────────────────────────────┐
│  Best Players to Buy                           [↻]  │
├──────────────────────────────────────────────────────┤
│                                                       │
│  Filters: Max Price [12.0m] ▼  Position [All] ▼     │
│                                                       │
│  🌟 Top Recommendations                              │
│                                                       │
│  ┌─────────────────────────────────────────────────┐ │
│  │ 1. Palmer (CHE, MID) £10.8m          📈 Rising  │ │
│  │    Form: 7.4 | xP: 7.1 | 8.2% owned             │ │
│  │    Next 5: ●● ● ●● ● ●                          │ │
│  │    • Excellent form (7.4)                        │ │
│  │    • Differential (8.2% owned)                   │ │
│  │    • Great value (32.1 pts/£m)                   │ │
│  │    [+] Add to Watchlist                          │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  ┌─────────────────────────────────────────────────┐ │
│  │ 2. Watkins (AVL, FWD) £9.2m                     │ │
│  │    Form: 6.8 | xP: 6.4 | 6.5% owned             │ │
│  │    Next 5: ●● ● ●● ● ●                          │ │
│  │    • Favorable upcoming fixtures                 │ │
│  │    • High transfer demand                        │ │
│  │    [+] Add to Watchlist                          │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  By Position:                                         │
│  [GKP] [DEF] [MID] [FWD]                             │
└──────────────────────────────────────────────────────┘
```

---

## 3. Gameweek History Chart Widget

### Requirements

**Purpose:** Visualize user's gameweek points over the season with bar chart.

### Data Source

```typescript
GET /entry/{fpl_id}/history/
```

### Response Structure

```json
{
  "current": [
    {
      "event": 1,
      "points": 68,
      "total_points": 68,
      "rank": 1234567,
      "rank_sort": 1234567,
      "overall_rank": 1234567,
      "bank": 5,
      "value": 1000,
      "event_transfers": 0,
      "event_transfers_cost": 0,
      "points_on_bench": 12
    },
    // ... for each gameweek
  ],
  "past": [], // Previous seasons
  "chips": [] // Chip usage
}
```

### Charting Library

```bash
npm install recharts
```

**Why Recharts?**
- React-friendly
- Simple API
- Responsive
- Built-in tooltips
- Works well with Tailwind

### Data Structure

```typescript
interface GameweekHistory {
  gameweek: number;
  points: number;
  totalPoints: number;
  rank: number;
  transfers: number;
  transfersCost: number;
  pointsOnBench: number;
  chipUsed?: string; // "Wildcard", "Bench Boost", etc.
}

interface GameweekHistoryWidget {
  history: GameweekHistory[];
  stats: {
    avgPoints: number;
    highestGW: { gw: number; points: number };
    lowestGW: { gw: number; points: number };
    totalPoints: number;
    currentRank: number;
  };
}
```

### Implementation

```typescript
// services/fpl/client.ts
async function getUserHistory(fplId: string) {
  const response = await this.fetch<any>(`/entry/${fplId}/history/`);
  
  const history: GameweekHistory[] = response.current.map((gw: any) => ({
    gameweek: gw.event,
    points: gw.points,
    totalPoints: gw.total_points,
    rank: gw.overall_rank,
    transfers: gw.event_transfers,
    transfersCost: gw.event_transfers_cost,
    pointsOnBench: gw.points_on_bench,
    chipUsed: response.chips.find((c: any) => c.event === gw.event)?.name,
  }));
  
  const stats = {
    avgPoints: history.reduce((sum, gw) => sum + gw.points, 0) / history.length,
    highestGW: history.reduce((max, gw) => gw.points > max.points ? gw : max, history[0]),
    lowestGW: history.reduce((min, gw) => gw.points < min.points ? gw : min, history[0]),
    totalPoints: history[history.length - 1]?.totalPoints || 0,
    currentRank: history[history.length - 1]?.rank || 0,
  };
  
  return { history, stats };
}
```



### Alternative: Line Chart (For Rank Over Time)



### Visual Layout

```
┌────────────────────────────────────────────────────┐
│  Gameweek History                            [↻]  │
├────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐          │
│  │ Avg  │  │ Best │  │Worst │  │Total │          │
│  │  54  │  │  82  │  │  28  │  │1,542 │          │
│  │      │  │ GW12 │  │ GW 4 │  │      │          │
│  └──────┘  └──────┘  └──────┘  └──────┘          │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │                                                │ │
│  │ 100│                                          │ │
│  │    │     █                                    │ │
│  │  80│     █    █         █                    │ │
│  │    │  █  █    █    █    █    █               │ │
│  │  60│  █  █  █ █    █  █ █  █ █    █         │ │
│  │    │█ █  █  █ █  █ █  █ █  █ █  █ █    █   │ │
│  │  40│█ █  █  █ █  █ █  █ █  █ █  █ █  █ █   │ │
│  │    │█ █  █  █ █  █ █  █ █  █ █  █ █  █ █   │ │
│  │  20│█ █  █  █ █  █ █  █ █  █ █  █ █  █ █   │ │
│  │    └────────────────────────────────────────  │ │
│  │     1  3  5  7  9 11 13 15 17 19 21 23 25    │ │
│  │                  Gameweek                     │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  █ 70+ pts  █ 50-69  █ 35-49  █ <35  ⬜ Chip     │
└────────────────────────────────────────────────────┘
```



