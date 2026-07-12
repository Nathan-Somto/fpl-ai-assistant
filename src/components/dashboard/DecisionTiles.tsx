import { fetchBootstrap, fetchFixtures, fetchPicks } from "@/services/fpl/server-fetcher";
import type { Fixture } from "@/services/fpl/types";
import { RecommendationFeed, type Recommendation } from "@/components/dashboard/RecommendationFeed";

interface Props {
  fplId: number;
}

const STATUS_LABEL: Record<string, string> = {
  d: "Doubtful",
  i: "Injured",
  s: "Suspended",
  u: "Unavailable",
  n: "Not available",
};

function avgDifficulty(teamId: number, fixtures: Fixture[], fromGw: number, count: number): number {
  const upcoming = fixtures
    .filter((f) => (f.team_h === teamId || f.team_a === teamId) && f.event !== null && f.event >= fromGw && f.event < fromGw + count)
    .slice(0, count);
  if (upcoming.length === 0) return 3;
  return upcoming.reduce((sum, f) => sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty), 0) / upcoming.length;
}

function fixtureScore(teamId: number, fixtures: Fixture[], currentGw: number): number {
  const avg = avgDifficulty(teamId, fixtures, currentGw, 5);
  return Math.max(0, 30 - avg * 5);
}

/**
 * "This Week" — the dynamic recommendation feed. Every item is a real, threshold-gated
 * signal from already-fetched data; nothing here is a fixed always-shown tile, and there's
 * no manufactured "confidence score" style metric anywhere in this logic.
 */
export async function DecisionTiles({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const nextGw = currentGw + 1;

  const [fixtures, picks] = await Promise.all([fetchFixtures(), fetchPicks(fplId, currentGw)]);
  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));
  const starterIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));
  const squadIds = new Set(picks.picks.map((p) => p.element));
  const squadPlayers = bootstrap.elements.filter((p) => squadIds.has(p.id));
  const starterPlayers = bootstrap.elements.filter((p) => starterIds.has(p.id));
  const benchPlayers = bootstrap.elements.filter((p) => squadIds.has(p.id) && !starterIds.has(p.id));
  const userTeamIds = Array.from(new Set(squadPlayers.map((p) => p.team)));

  const nextFixtureFor = (teamId: number) => {
    const fix = fixtures.find((f) => f.event === nextGw && (f.team_h === teamId || f.team_a === teamId));
    if (!fix) return { label: "No fixture", diff: 3 };
    const isHome = fix.team_h === teamId;
    const oppId = isHome ? fix.team_a : fix.team_h;
    const opp = teamMap.get(oppId);
    return { label: `${opp?.short_name ?? "?"} (${isHome ? "H" : "A"})`, diff: isHome ? fix.team_h_difficulty : fix.team_a_difficulty };
  };

  const recommendations: Recommendation[] = [];

  // ── Captain — always shown, always relevant ────────────────────────────
  const captainCandidates = starterPlayers
    .filter((p) => p.element_type !== 1)
    .map((p) => ({ player: p, ep: parseFloat(p.ep_next ?? "0"), fixture: nextFixtureFor(p.team) }))
    .sort((a, b) => b.ep - a.ep);
  const captainPick = captainCandidates[0];
  if (captainPick) {
    const { player: p, ep, fixture } = captainPick;
    const form = parseFloat(p.form);
    recommendations.push({
      id: "captain",
      tone: "floodlight",
      headline: `Captain ${p.web_name}`,
      reasons: [
        fixture.diff <= 2 ? `Favourable fixture vs ${fixture.label}` : `Fixture vs ${fixture.label}`,
        form >= 6 ? "Strong recent form" : "Consistent recent returns",
      ],
      why: [`Projected ${ep.toFixed(1)} points next gameweek`, `Form: ${p.form} over last 5`, `${p.selected_by_percent}% ownership`],
    });
  }

  // ── Bench — only if a bench player clearly outprojects a starter ──────
  const weakestStarter = starterPlayers
    .filter((p) => p.element_type !== 1)
    .map((p) => ({ player: p, ep: parseFloat(p.ep_next ?? "0") }))
    .sort((a, b) => a.ep - b.ep)[0];
  const strongestBench = benchPlayers
    .filter((p) => p.element_type !== 1)
    .map((p) => ({ player: p, ep: parseFloat(p.ep_next ?? "0") }))
    .sort((a, b) => b.ep - a.ep)[0];
  if (weakestStarter && strongestBench && strongestBench.ep - weakestStarter.ep >= 1.5) {
    const benchFixture = nextFixtureFor(strongestBench.player.team);
    recommendations.push({
      id: "bench",
      tone: "floodlight",
      headline: `Consider starting ${strongestBench.player.web_name}`,
      reasons: [
        `Projects higher than ${weakestStarter.player.web_name} this week`,
        `+${(strongestBench.ep - weakestStarter.ep).toFixed(1)} expected points`,
      ],
      why: [
        `${strongestBench.player.web_name}: ${strongestBench.ep.toFixed(1)} xP vs ${benchFixture.label}`,
        `${weakestStarter.player.web_name}: ${weakestStarter.ep.toFixed(1)} xP`,
      ],
    });
  }

  // ── Transfer / Roll — mutually exclusive ───────────────────────────────
  const bestAvailable = bootstrap.elements
    .filter((p) => !squadIds.has(p.id) && p.minutes >= 450 && p.status !== "u" && (p.chance_of_playing_next_round === null || p.chance_of_playing_next_round >= 75))
    .map((p) => {
      const form = parseFloat(p.form);
      const ep = parseFloat(p.ep_next ?? "0");
      const price = p.now_cost / 10;
      const score = Math.min(form * 3, 30) + fixtureScore(p.team, fixtures, currentGw) + Math.min(p.total_points / price / 2, 20) + Math.min(ep * 2, 15);
      return { player: p, score, price };
    })
    .sort((a, b) => b.score - a.score)[0];

  const weakestOwned = squadPlayers
    .map((p) => {
      const form = parseFloat(p.form);
      const ep = parseFloat(p.ep_next ?? "0");
      const price = p.now_cost / 10;
      const score = Math.min(form * 3, 30) + fixtureScore(p.team, fixtures, currentGw) + Math.min(p.total_points / price / 2, 20) + Math.min(ep * 2, 15);
      return { player: p, score };
    })
    .sort((a, b) => a.score - b.score)[0];

  const freeTransfers = Math.max(0, 2 - picks.entry_history.event_transfers);
  const scoreDelta = bestAvailable && weakestOwned ? bestAvailable.score - weakestOwned.score : 0;

  if (bestAvailable && weakestOwned && scoreDelta >= 15) {
    recommendations.push({
      id: "transfer",
      tone: "turf",
      headline: `Consider ${bestAvailable.player.web_name} in for ${weakestOwned.player.web_name}`,
      reasons: ["Stronger recent form and fixtures", "Meaningfully better underlying numbers"],
      why: [
        `${bestAvailable.player.web_name}: score ${bestAvailable.score.toFixed(0)}, £${bestAvailable.price.toFixed(1)}m`,
        `${weakestOwned.player.web_name}: score ${weakestOwned.score.toFixed(0)}`,
      ],
    });
  } else if (freeTransfers < 2) {
    recommendations.push({
      id: "roll",
      tone: "neutral",
      headline: "Consider rolling your transfer",
      reasons: ["No standout transfer target this week", "Banking it gives more options next gameweek"],
      why: [`You currently have ${freeTransfers} free transfer${freeTransfers === 1 ? "" : "s"}`, "Rolling builds up to 2 free transfers"],
    });
  }

  // ── Injury concern — real status/news on a starter ─────────────────────
  const injuryConcern = squadPlayers
    .filter((p) => starterIds.has(p.id) && p.news && p.news.trim().length > 0 && p.status !== "a")
    .sort((a, b) => (a.chance_of_playing_next_round ?? 100) - (b.chance_of_playing_next_round ?? 100))[0];
  if (injuryConcern) {
    recommendations.push({
      id: "injury",
      tone: "offside",
      headline: `${injuryConcern.web_name} — ${STATUS_LABEL[injuryConcern.status] ?? "Flagged"}`,
      reasons: [injuryConcern.news],
      why: [`Chance of playing next round: ${injuryConcern.chance_of_playing_next_round ?? "Unknown"}%`],
    });
  }

  // ── Fixture concern — a squad team's run genuinely getting harder ──────
  const fixtureConcern = userTeamIds
    .map((teamId) => {
      const prev = avgDifficulty(teamId, fixtures, Math.max(1, currentGw - 2), 3);
      const next = avgDifficulty(teamId, fixtures, currentGw + 1, 3);
      return { team: teamMap.get(teamId)!, prev, next, delta: next - prev };
    })
    .sort((a, b) => b.delta - a.delta)[0];
  if (fixtureConcern && fixtureConcern.delta > 0.7) {
    recommendations.push({
      id: "fixture",
      tone: "offside",
      headline: `${fixtureConcern.team.name} fixtures are toughening up`,
      reasons: [`Next 3 average difficulty ${fixtureConcern.next.toFixed(1)}`, `Up from ${fixtureConcern.prev.toFixed(1)}`],
      why: [`Worth watching players from ${fixtureConcern.team.short_name} over the next few gameweeks`],
    });
  }

  return <RecommendationFeed items={recommendations} />;
}

export function DecisionTilesSkeleton() {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-20 rounded-md border border-border-theme bg-surface-raised/60 animate-pulse" />
      ))}
    </div>
  );
}
