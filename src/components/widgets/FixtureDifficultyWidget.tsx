import { Suspense } from "react";
import { fetchBootstrap, fetchFixtures, fetchPicks } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { DifficultyBadge } from "@/components/widgets/DifficultyIndicator";
import { refreshBootstrap, refreshFixtures } from "@/app/actions/fpl-revalidate";


interface Props { fplId: number; currentGw: number }

async function FixtureContent({ fplId, currentGw }: Props) {
  const [bootstrap, fixtures, picks] = await Promise.all([
    fetchBootstrap(),
    fetchFixtures(),
    fetchPicks(fplId, currentGw),
  ]);

  const { teams } = bootstrap;
  const userTeamIds = new Set(
    picks.picks.map((p) => {
      const player = bootstrap.elements.find((el) => el.id === p.element);
      return player?.team;
    }).filter(Boolean) as number[]
  );

  // Next 5 upcoming GWs
  const upcoming = [currentGw + 1, currentGw + 2, currentGw + 3, currentGw + 4, currentGw + 5];

  const rows = Array.from(userTeamIds).map((teamId) => {
    const team = teams.find((t) => t.id === teamId)!;
    const teamFixtures = upcoming.map((gw) => {
      const fix = fixtures.find(
        (f) => f.event === gw && (f.team_h === teamId || f.team_a === teamId)
      );
      if (!fix) return null;
      const isHome = fix.team_h === teamId;
      const oppId = isHome ? fix.team_a : fix.team_h;
      const opp = teams.find((t) => t.id === oppId);
      const diff = isHome ? fix.team_h_difficulty : fix.team_a_difficulty;
      return { opp: opp?.short_name ?? "?", isHome, diff };
    });
    return { team, fixtures: teamFixtures };
  });

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
    await refreshFixtures();
  }

  return (
    <WidgetCard
      title="Fixture Difficulty"
      subtitle={`Next 5 GWs from GW${currentGw + 1}`}
      onRefresh={handleRefresh}
      className="col-span-2"
    >
      <div className="px-4 py-3 divide-y divide-white/5 overflow-y-auto max-h-72">
        {rows.map(({ team, fixtures: fixes }) => (
          <div key={team.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
            <span className="w-8 text-white/60 text-[11px] font-bold shrink-0">
              {team.short_name}
            </span>
            <div className="flex gap-1.5 flex-wrap">
              {fixes.map((f, i) =>
                f ? (
                  <DifficultyBadge
                    key={i}
                    difficulty={f.diff}
                    label={`${f.opp}${f.isHome ? "(H)" : "(A)"}`}
                  />
                ) : (
                  <span key={i} className="text-white/20 text-[10px] px-1.5 py-0.5 rounded border border-white/5">
                    BGW
                  </span>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

export function FixtureDifficultyWidget({ fplId, currentGw }: Props) {
  return (
    <Suspense fallback={<FixtureDifficultySkeleton />}>
      <FixtureContent fplId={fplId} currentGw={currentGw} />
    </Suspense>
  );
}

export function FixtureDifficultySkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden col-span-2 animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-36 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-3 items-center">
            <div className="h-3 w-8 rounded bg-white/10" />
            <div className="flex gap-1.5">
              {Array.from({ length: 5 }).map((_, j) => (
                <div key={j} className="h-5 w-16 rounded bg-white/10" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
