import { Suspense } from "react";
import { fetchBootstrap, fetchFixtures } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";
import { BestPlayersToBuyClient, type BuyCandidate } from "./BestPlayersToBuyClient";
import type { Player, Fixture } from "@/services/fpl/types";

function getFixtureScore(teamId: number, fixtures: Fixture[], currentGw: number): number {
  const upcoming = fixtures
    .filter(
      (f) =>
        (f.team_h === teamId || f.team_a === teamId) &&
        f.event !== null &&
        f.event >= currentGw &&
        f.event < currentGw + 5
    )
    .slice(0, 5);
  if (upcoming.length === 0) return 0;
  const avgDiff =
    upcoming.reduce((sum, f) => {
      const d = f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty;
      return sum + d;
    }, 0) / upcoming.length;
  return Math.max(0, 30 - avgDiff * 5);
}

function getFixtureAvg(teamId: number, fixtures: Fixture[], currentGw: number, count: number): number {
  const upcoming = fixtures
    .filter(
      (f) =>
        (f.team_h === teamId || f.team_a === teamId) &&
        f.event !== null &&
        f.event >= currentGw &&
        f.event < currentGw + count
    )
    .slice(0, count);
  if (upcoming.length === 0) return 3;
  return (
    upcoming.reduce((sum, f) => {
      return sum + (f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty);
    }, 0) / upcoming.length
  );
}

async function BestPlayersToBuyContent() {
  const [bootstrap, fixtures] = await Promise.all([
    fetchBootstrap(),
    fetchFixtures(),
  ]);

  const currentGw =
    bootstrap.events.find((e) => e.is_current)?.id ??
    bootstrap.events.find((e) => e.is_next)?.id ??
    1;

  const posMap: Record<number, string> = {};
  bootstrap.element_types.forEach((t) => {
    posMap[t.id] = t.singular_name_short;
  });

  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));

  const candidates: BuyCandidate[] = bootstrap.elements
    .filter((p: Player) => {
      const playable =
        p.chance_of_playing_next_round === null ||
        p.chance_of_playing_next_round >= 75;
      return playable && p.minutes >= 450 && p.status !== "u";
    })
    .map((p: Player) => {
      const team = teamMap.get(p.team);
      const position = posMap[p.element_type] ?? "UNK";
      const price = p.now_cost / 10;
      const form = parseFloat(p.form);
      const ppg = parseFloat(p.points_per_game);
      const ownership = parseFloat(p.selected_by_percent);
      const ep = parseFloat(p.ep_next ?? "0");
      const netTransfers = p.transfers_in_event - p.transfers_out_event;

      // Scoring components
      const formScore = Math.min(form * 3, 30);
      const fixtureScore = getFixtureScore(p.team, fixtures, currentGw);
      const pointsPerMillion = p.total_points / price;
      const valueScore = Math.min(pointsPerMillion / 2, 20);
      const epScore = Math.min(ep * 2, 15);
      const ownershipScore = ownership < 10 ? 10 : ownership < 20 ? 5 : 0;
      const totalScore = formScore + fixtureScore + valueScore + epScore + ownershipScore;

      const reasoning: string[] = [];
      if (form >= 7.0) reasoning.push(`Excellent form (${form.toFixed(1)})`);
      if (fixtureScore >= 20) reasoning.push("Favorable upcoming fixtures");
      if (pointsPerMillion >= 30) reasoning.push(`Great value (${pointsPerMillion.toFixed(1)} pts/£m)`);
      if (ownership < 10) reasoning.push(`Differential (${ownership.toFixed(1)}% owned)`);
      if (p.transfers_in_event >= 100_000) reasoning.push("High transfer demand this GW");

      const trend: "rising" | "stable" | "falling" =
        netTransfers > 50_000 ? "rising" : netTransfers < -50_000 ? "falling" : "stable";

      return {
        id: p.id,
        webName: p.web_name,
        teamShortName: team?.short_name ?? "",
        position,
        nowCost: price,
        form,
        pointsPerGame: ppg,
        selectedBy: ownership,
        transfersIn: p.transfers_in_event,
        expectedPoints: ep,
        fixtureAvgNext3: getFixtureAvg(p.team, fixtures, currentGw, 3),
        fixtureAvgNext5: getFixtureAvg(p.team, fixtures, currentGw, 5),
        valueScore: totalScore,
        trend,
        reasoning,
      } satisfies BuyCandidate;
    })
    .sort((a, b) => b.valueScore - a.valueScore)
    .slice(0, 50);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard
      title="Best to Buy"
      subtitle={`GW${currentGw} targets`}
      onRefresh={handleRefresh}
    >
      <BestPlayersToBuyClient players={candidates} />
    </WidgetCard>
  );
}

export function BestPlayersToBuyWidget() {
  return (
    <Suspense fallback={<BestPlayersToBuySkeleton />}>
      <BestPlayersToBuyContent />
    </Suspense>
  );
}

export function BestPlayersToBuySkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden col-span-2 animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-32 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        <div className="flex gap-2 mb-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-6 w-10 rounded-full bg-white/5" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
