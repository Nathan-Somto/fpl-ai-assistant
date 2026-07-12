import { fetchBootstrap, fetchPicks, fetchEntryHistory } from "@/services/fpl/server-fetcher";

interface Props {
  fplId: number;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="font-mono text-lg font-semibold text-white">{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-white/40">{label}</span>
    </div>
  );
}

/** Typography-only key metrics row — no cards, per the spec. */
export async function KeyMetrics({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;

  const [picks, history] = await Promise.all([fetchPicks(fplId, currentGw), fetchEntryHistory(fplId)]);
  const { points, rank, overall_rank, bank, event_transfers } = picks.entry_history;
  const freeTransfers = Math.max(0, 2 - event_transfers);

  const currentIdx = history.current.findIndex((gw) => gw.event === currentGw);
  const prevOverallRank = currentIdx > 0 ? history.current[currentIdx - 1].overall_rank : null;
  // Rank numbers go down as you improve, so a positive delta here means the rank got better.
  const rankDelta = prevOverallRank !== null ? prevOverallRank - overall_rank : null;

  return (
    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
      <Metric label="GW Points" value={points} />
      <Metric label="GW Rank" value={rank.toLocaleString()} />
      <div className="flex items-baseline gap-1.5">
        <Metric label="Overall Rank" value={overall_rank.toLocaleString()} />
        {rankDelta !== null && rankDelta !== 0 && (
          <span className={`font-mono text-xs font-semibold ${rankDelta > 0 ? "text-turf" : "text-offside"}`}>
            {rankDelta > 0 ? "▲" : "▼"}
            {Math.abs(rankDelta).toLocaleString()}
          </span>
        )}
      </div>
      <Metric label="In Bank" value={`£${(bank / 10).toFixed(1)}m`} />
      <Metric label="Free Transfers" value={freeTransfers} />
    </div>
  );
}

export function KeyMetricsSkeleton() {
  return (
    <div className="flex flex-wrap gap-6 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-6 w-20 rounded bg-surface-raised" />
      ))}
    </div>
  );
}
