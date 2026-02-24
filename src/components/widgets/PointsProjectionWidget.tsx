import { Suspense } from "react";
import { fetchBootstrap, fetchFixtures, fetchPicks } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";

interface Props { fplId: number; currentGw: number }

async function ProjectionContent({ fplId, currentGw }: Props) {
  const [bootstrap, fixtures, picks] = await Promise.all([
    fetchBootstrap(),
    fetchFixtures(),
    fetchPicks(fplId, currentGw),
  ]);

  const userPlayerIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));
  const userPlayers = bootstrap.elements.filter((p) => userPlayerIds.has(p.id));

  const nextGWs = [1, 2, 3, 4, 5].map((offset) => {
    const gw = currentGw + offset;
    const totalEp = userPlayers.reduce((sum, p) => {
      // For GW+1 use ep_next, for further GWs use ep_this as rough proxy
      const ep = offset === 1 ? parseFloat(p.ep_next ?? "0") : parseFloat(p.ep_this ?? "0") * 0.9 ** (offset - 1);
      const hasFix = fixtures.some(
        (f) => f.event === gw && (f.team_h === p.team || f.team_a === p.team)
      );
      return sum + (hasFix ? ep : 0);
    }, 0);

    const fixtureScores = userPlayers.map((p) => {
      const fix = fixtures.find(
        (f) => f.event === gw && (f.team_h === p.team || f.team_a === p.team)
      );
      if (!fix) return 5;
      const isHome = fix.team_h === p.team;
      return isHome ? fix.team_h_difficulty : fix.team_a_difficulty;
    });
    const avgDiff = fixtureScores.reduce((a, b) => a + b, 0) / fixtureScores.length;

    const quality =
      avgDiff <= 2 ? "Excellent" : avgDiff <= 3 ? "Good" : avgDiff <= 4 ? "Average" : "Difficult";
    const qualityColor =
      avgDiff <= 2
        ? "text-emerald-400"
        : avgDiff <= 3
        ? "text-green-400"
        : avgDiff <= 4
        ? "text-yellow-400"
        : "text-red-400";

    const topContributors = userPlayers
      .map((p) => ({
        name: p.web_name,
        ep: offset === 1 ? parseFloat(p.ep_next ?? "0") : parseFloat(p.ep_this ?? "0"),
      }))
      .sort((a, b) => b.ep - a.ep)
      .slice(0, 2);

    return { gw, projected: Math.round(totalEp), quality, qualityColor, topContributors };
  });

  const avg = Math.round(nextGWs.reduce((s, g) => s + g.projected, 0) / nextGWs.length);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard
      title="Points Projection"
      subtitle="Next 5 GWs"
      onRefresh={handleRefresh}
      className="col-span-1"
    >
      <div className="px-4 py-3 space-y-2 overflow-y-auto max-h-80">
        {nextGWs.map(({ gw, projected, quality, qualityColor, topContributors }) => (
          <div key={gw} className="rounded-lg bg-white/3 border border-white/5 px-3 py-2.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-white/60 text-[10px] font-semibold">GW{gw}</span>
              <span className={`text-[10px] font-bold ${qualityColor}`}>{quality}</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-white text-xl font-black leading-none">{projected}</span>
              <span className="text-white/40 text-xs mb-0.5">pts projected</span>
            </div>
            {/* Simple bar */}
            <div className="mt-1.5 h-1 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(to right, var(--accent-primary), #10b981)", width: `${Math.min(100, (projected / 100) * 100)}%` }}
              />
            </div>
            <div className="mt-1.5 text-white/30 text-[10px]">
              Top: {topContributors.map((c) => `${c.name} (${c.ep.toFixed(1)})`).join(", ")}
            </div>
          </div>
        ))}
        <div className="pt-1 border-t border-white/5 flex items-center justify-between">
          <span className="text-white/40 text-xs">Average Projection</span>
          <span className="text-white font-black text-sm">{avg} pts/GW</span>
        </div>
      </div>
    </WidgetCard>
  );
}

export function PointsProjectionWidget({ fplId, currentGw }: Props) {
  return (
    <Suspense fallback={<PointsProjectionSkeleton />}>
      <ProjectionContent fplId={fplId} currentGw={currentGw} />
    </Suspense>
  );
}

export function PointsProjectionSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-32 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
