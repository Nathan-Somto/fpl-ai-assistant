import { Suspense } from "react";
import { fetchBootstrap, fetchGameweekFixtures, fetchPicks } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { DifficultyDots } from "@/components/widgets/DifficultyIndicator";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";
import { Star } from "lucide-react";

interface Props { fplId: number; currentGw: number }

async function CaptaincyContent({ fplId, currentGw }: Props) {
  const nextGw = currentGw + 1;
  const [bootstrap, nextFixtures, picks] = await Promise.all([
    fetchBootstrap(),
    fetchGameweekFixtures(nextGw),
    fetchPicks(fplId, currentGw),
  ]);

  const userPlayerIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));

  const candidates = bootstrap.elements
    .filter((p) => userPlayerIds.has(p.id) && p.element_type !== 1) // exclude GKs
    .map((p) => {
      const team = bootstrap.teams.find((t) => t.id === p.team)!;
      const fix = nextFixtures.find(
        (f) => f.team_h === p.team || f.team_a === p.team
      );
      const isHome = fix?.team_h === p.team;
      const oppId = fix ? (isHome ? fix.team_a : fix.team_h) : null;
      const opp = oppId ? bootstrap.teams.find((t) => t.id === oppId) : null;
      const diff = fix ? (isHome ? fix.team_h_difficulty : fix.team_a_difficulty) : 5;
      return {
        id: p.id,
        webName: p.web_name,
        teamShort: team.short_name,
        ep: parseFloat(p.ep_next ?? "0"),
        form: parseFloat(p.form),
        ownership: parseFloat(p.selected_by_percent),
        fixture: opp ? `${opp.short_name} (${isHome ? "H" : "A"})` : "No fix",
        difficulty: diff,
        differential: parseFloat(p.selected_by_percent) < 20,
      };
    })
    .sort((a, b) => b.ep - a.ep);

  const top = candidates.slice(0, 5);
  const differentials = candidates.filter((c) => c.differential).slice(0, 3);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard title="Captain Picks" subtitle={`GW${nextGw} suggestions`} onRefresh={handleRefresh}>
      <div className="px-4 py-3 space-y-4 overflow-y-auto max-h-80">
        <section>
          <p className="text-[10px] font-bold uppercase tracking-widest text-accent-primary mb-2">
            From Your Squad
          </p>
          <div className="space-y-1.5">
            {top.map((c, i) => (
              <div
                key={c.id}
                className="flex items-center gap-2 rounded-lg bg-white/3 border border-white/5 px-3 py-2"
              >
                <span className="text-white/30 text-[10px] font-black w-3">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-white text-xs font-bold">{c.webName}</span>
                  <span className="text-white/40 text-[10px] ml-1">{c.teamShort}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-white/40 text-[10px]">{c.fixture}</span>
                    <DifficultyDots difficulty={c.difficulty} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-emerald-400 text-xs font-black">{c.ep.toFixed(1)} xP</div>
                  <div className="text-white/30 text-[10px]">{c.ownership.toFixed(1)}% owned</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {differentials.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400 mb-2">
              🎯 Differentials (&lt;20% owned)
            </p>
            <div className="space-y-1.5">
              {differentials.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 rounded-lg bg-amber-500/5 border border-amber-500/15 px-3 py-2"
                >
                  <Star className="w-3 h-3 text-amber-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-white text-xs font-bold">{c.webName}</span>
                    <span className="text-white/40 text-[10px] ml-1">{c.teamShort}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-white/40 text-[10px]">{c.fixture}</span>
                      <DifficultyDots difficulty={c.difficulty} />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-amber-400 text-xs font-black">{c.ep.toFixed(1)} xP</div>
                    <div className="text-white/30 text-[10px]">{c.ownership.toFixed(1)}% owned</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </WidgetCard>
  );
}

export function CaptaincyWidget({ fplId, currentGw }: Props) {
  return (
    <Suspense fallback={<CaptaincySkeleton />}>
      <CaptaincyContent fplId={fplId} currentGw={currentGw} />
    </Suspense>
  );
}

export function CaptaincySkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
