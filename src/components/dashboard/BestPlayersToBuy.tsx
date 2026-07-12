import { fetchBootstrap, fetchFixtures } from "@/services/fpl/server-fetcher";
import type { Fixture } from "@/services/fpl/types";
import { InsightSection } from "@/components/dashboard/InsightSection";
import { BestPlayersToBuyTabs, type BuyCandidate } from "@/components/dashboard/BestPlayersToBuyTabs";
import { toProcessedPlayer } from "@/lib/processedPlayer";

const POSITION_LABEL: Record<number, BuyCandidate["position"]> = { 1: "GKP", 2: "DEF", 3: "MID", 4: "FWD" };

function fixtureScore(teamId: number, fixtures: Fixture[], currentGw: number): number {
  const upcoming = fixtures
    .filter((f) => (f.team_h === teamId || f.team_a === teamId) && f.event !== null && f.event >= currentGw && f.event < currentGw + 5)
    .slice(0, 5);
  if (upcoming.length === 0) return 0;
  const avgDiff = upcoming.reduce((sum, f) => sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty), 0) / upcoming.length;
  return Math.max(0, 30 - avgDiff * 5);
}

/** Best Players To Buy — GKP/DEF/MID/FWD tabs, up to 5 per position, same composite score used elsewhere. */
export async function BestPlayersToBuy() {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const fixtures = await fetchFixtures();
  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));

  const candidates: BuyCandidate[] = bootstrap.elements
    .filter((p) => p.minutes >= 450 && p.status !== "u" && (p.chance_of_playing_next_round === null || p.chance_of_playing_next_round >= 75))
    .map((p) => {
      const form = parseFloat(p.form);
      const ep = parseFloat(p.ep_next ?? "0");
      const price = p.now_cost / 10;
      const score =
        Math.min(form * 3, 30) + fixtureScore(p.team, fixtures, currentGw) + Math.min(p.total_points / price / 2, 20) + Math.min(ep * 2, 15);
      return {
        player: toProcessedPlayer(p, teamMap.get(p.team)),
        position: POSITION_LABEL[p.element_type] ?? "MID",
        price,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <InsightSection title="Best Players To Buy">
      <BestPlayersToBuyTabs candidates={candidates} />
    </InsightSection>
  );
}

export function BestPlayersToBuySkeleton() {
  return (
    <div className="rounded-md border border-border-theme animate-pulse">
      <div className="px-3 py-2 border-b border-border-theme">
        <div className="h-4 w-36 rounded bg-white/10" />
      </div>
      <div className="px-3 py-2.5 space-y-2.5">
        <div className="h-6 rounded-full bg-white/5" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-5 rounded bg-white/5" />
        ))}
      </div>
    </div>
  );
}
