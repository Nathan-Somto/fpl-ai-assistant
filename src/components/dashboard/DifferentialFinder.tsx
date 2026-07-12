import { fetchBootstrap, fetchFixtures } from "@/services/fpl/server-fetcher";
import type { Fixture } from "@/services/fpl/types";
import { InsightSection } from "@/components/dashboard/InsightSection";
import { PlayerListRow } from "@/components/dashboard/PlayerListRow";
import { toProcessedPlayer } from "@/lib/processedPlayer";

/**
 * Fixture-difficulty component of the score, next 5 GWs — same shape used by the other
 * scoring widgets, just rescaled to this component's 0–20 band.
 */
function fixtureScore(teamId: number, fixtures: Fixture[], currentGw: number): number {
  const upcoming = fixtures
    .filter((f) => (f.team_h === teamId || f.team_a === teamId) && f.event !== null && f.event >= currentGw && f.event < currentGw + 5)
    .slice(0, 5);
  if (upcoming.length === 0) return 10; // no fixture data yet — neutral rather than penalised
  const avgDiff = upcoming.reduce((sum, f) => sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty), 0) / upcoming.length;
  return Math.max(0, Math.min(20, (5 - avgDiff) * 5));
}

/**
 * Differential Finder — rescored from first principles rather than just loosening the old
 * thresholds. The old version combined four hard-AND filters (ownership<10 AND form>=4 AND
 * ep>=3 AND status==="a"), which frequently produced zero results whenever any one signal
 * was weak. This version keeps only genuine *eligibility* checks as filters (real ownership
 * ceiling, real availability, enough minutes to judge) and moves everything else — form,
 * fixtures, underlying attacking numbers (xGI per 90), value — into the score, so the list
 * is always populated as long as any low-owned player has played meaningful minutes.
 */
export async function DifferentialFinder() {
  const [bootstrap, fixtures] = await Promise.all([fetchBootstrap(), fetchFixtures()]);
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const finishedGws = Math.max(1, bootstrap.events.filter((e) => e.finished).length);
  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));

  const candidates = bootstrap.elements
    .filter((p) => {
      const ownership = parseFloat(p.selected_by_percent);
      const trulyAvailable = p.status === "a" || (p.chance_of_playing_next_round ?? 100) >= 75;
      return ownership < 15 && trulyAvailable && p.minutes >= 180;
    })
    .map((p) => {
      const ownership = parseFloat(p.selected_by_percent);
      const form = parseFloat(p.form);
      const price = p.now_cost / 10;
      const minutesPerGame = p.minutes / finishedGws;
      const xgi90 = parseFloat(p.expected_goal_involvements || "0") / Math.max(1, p.minutes / 90);
      const pointsPerMillion = p.total_points / price;

      // Ownership: reward genuinely low ownership, not just "under the ceiling"
      const ownershipScore = ownership < 3 ? 20 : ownership < 6 ? 16 : ownership < 10 ? 10 : 5;
      const formScore = Math.min(form * 2.5, 20);
      const fxScore = fixtureScore(p.team, fixtures, currentGw);
      const xgiScore = Math.min(xgi90 * 40, 20);
      const minutesScore = Math.min(minutesPerGame / 9, 10); // ~90 min/game → full marks
      const valueScore = Math.min(pointsPerMillion / 3, 10);

      const score = ownershipScore + formScore + fxScore + xgiScore + minutesScore + valueScore;

      return {
        player: toProcessedPlayer(p, teamMap.get(p.team)),
        ownership,
        form,
        xgi90,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <InsightSection title="Differential Finder">
      <div className="space-y-1.5">
        {candidates.map((c) => (
          <PlayerListRow key={c.player.id} player={c.player}>
            <div className="flex items-center gap-2 py-1">
              <span className="font-mono text-white/30 text-[9px] w-8 shrink-0">{c.player.position_name.slice(0, 3).toUpperCase()}</span>
              <span className="flex-1 min-w-0 text-white text-xs font-bold truncate">
                {c.player.web_name} <span className="text-white/40 font-normal">{c.player.team_short_name}</span>
              </span>
              <span className="font-mono text-white/40 text-[9px] shrink-0">{c.xgi90.toFixed(2)} xGI90</span>
              <span className="font-mono text-floodlight text-[10px] shrink-0">{c.ownership.toFixed(1)}%</span>
            </div>
          </PlayerListRow>
        ))}
        {candidates.length === 0 && <p className="text-white/30 text-xs">No standout differentials right now</p>}
      </div>
    </InsightSection>
  );
}

export function DifferentialFinderSkeleton() {
  return (
    <div className="rounded-md border border-border-theme animate-pulse">
      <div className="px-3 py-2 border-b border-border-theme">
        <div className="h-4 w-32 rounded bg-white/10" />
      </div>
      <div className="px-3 py-2.5 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-5 rounded bg-white/5" />
        ))}
      </div>
    </div>
  );
}
