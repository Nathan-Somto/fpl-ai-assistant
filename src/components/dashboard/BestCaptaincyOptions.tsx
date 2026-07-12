import { fetchBootstrap, fetchFixtures, fetchPicks } from "@/services/fpl/server-fetcher";
import { InsightSection } from "@/components/dashboard/InsightSection";
import { PlayerListRow } from "@/components/dashboard/PlayerListRow";
import { toProcessedPlayer } from "@/lib/processedPlayer";

interface Props {
  fplId: number;
}

/** Best Captaincy Options — up to 5 players, ranked by next-fixture expected points. */
export async function BestCaptaincyOptions({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const nextGw = currentGw + 1;

  const [fixtures, picks] = await Promise.all([fetchFixtures(), fetchPicks(fplId, currentGw)]);
  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));
  const starterIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));

  const candidates = bootstrap.elements
    .filter((p) => starterIds.has(p.id) && p.element_type !== 1)
    .map((p) => {
      const fix = fixtures.find((f) => f.event === nextGw && (f.team_h === p.team || f.team_a === p.team));
      const isHome = fix?.team_h === p.team;
      const oppId = fix ? (isHome ? fix.team_a : fix.team_h) : null;
      const opp = oppId ? teamMap.get(oppId) : null;
      return {
        player: toProcessedPlayer(p, teamMap.get(p.team)),
        ep: parseFloat(p.ep_next ?? "0"),
        fixture: opp ? `${opp.short_name} (${isHome ? "H" : "A"})` : "No fixture",
      };
    })
    .sort((a, b) => b.ep - a.ep)
    .slice(0, 5);

  return (
    <InsightSection title="Best Captaincy Options">
      <div className="space-y-1.5">
        {candidates.map((c, i) => (
          <PlayerListRow key={c.player.id} player={c.player}>
            <div className="flex items-center gap-2 py-1">
              <span className="font-mono text-white/30 text-[10px] font-black w-3 shrink-0">{i + 1}</span>
              <span className="flex-1 min-w-0 text-white text-xs font-bold truncate">{c.player.web_name}</span>
              <span className="text-white/40 text-[10px] shrink-0">{c.fixture}</span>
              <span className="font-mono text-turf text-xs font-black shrink-0">{c.ep.toFixed(1)}</span>
            </div>
          </PlayerListRow>
        ))}
        {candidates.length === 0 && <p className="text-white/30 text-xs">No data</p>}
      </div>
    </InsightSection>
  );
}

export function BestCaptaincyOptionsSkeleton() {
  return (
    <div className="rounded-md border border-border-theme animate-pulse">
      <div className="px-3 py-2 border-b border-border-theme">
        <div className="h-4 w-40 rounded bg-white/10" />
      </div>
      <div className="px-3 py-2.5 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-5 rounded bg-white/5" />
        ))}
      </div>
    </div>
  );
}
