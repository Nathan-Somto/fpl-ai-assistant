import { fetchBootstrap, fetchEntryHistory } from "@/services/fpl/server-fetcher";
import { GameweekProgressionChart, type ProgressionPoint } from "@/components/dashboard/GameweekProgressionChart";

interface Props {
  fplId: number;
}

/** Historical performance — points and overall rank trend, for reflection, not decisions.
 *  Each gameweek's points are banded against the real official average score for that
 *  gameweek (bootstrap events' `average_entry_score`), not an arbitrary fixed cutoff. */
export async function GameweekProgression({ fplId }: Props) {
  const [bootstrap, history] = await Promise.all([fetchBootstrap(), fetchEntryHistory(fplId)]);
  const avgByGw = new Map(bootstrap.events.map((e) => [e.id, e.average_entry_score]));

  const data: ProgressionPoint[] = history.current.map((gw) => {
    const avg = avgByGw.get(gw.event) ?? gw.points;
    const delta = gw.points - avg;
    const band: ProgressionPoint["band"] = delta >= 10 ? "good" : delta <= -10 ? "bad" : "okay";
    return { gw: gw.event, points: gw.points, rank: gw.overall_rank, band };
  });

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-wider text-white/35 mb-2">Gameweek Progression</p>
      <div className="rounded-md border border-border-theme bg-surface-raised/60 px-3 py-3">
        {data.length > 0 ? (
          <GameweekProgressionChart data={data} />
        ) : (
          <p className="text-white/30 text-xs py-4 text-center">No history yet this season</p>
        )}
      </div>
    </div>
  );
}

export function GameweekProgressionSkeleton() {
  return (
    <div>
      <div className="h-3 w-36 rounded bg-white/10 mb-2 animate-pulse" />
      <div className="h-48 rounded-md border border-border-theme bg-surface-raised/60 animate-pulse" />
    </div>
  );
}
