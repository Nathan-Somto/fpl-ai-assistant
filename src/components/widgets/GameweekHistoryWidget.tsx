import { fetchEntryHistory } from "@/services/fpl/server-fetcher";
import type { EntryHistoryGW } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { GameweekHistoryChart } from "@/components/widgets/GameweekHistoryChart";
import type { GWHistoryEntry } from "@/components/widgets/GameweekHistoryChart";
import { TrendingUp, Award, TrendingDown, Hash } from "lucide-react";

interface Props {
  fplId: number;
}

const CHIP_DISPLAY: Record<string, string> = {
  wildcard: "Wildcard",
  bboost:   "Bench Boost",
  "3xc":    "Triple Captain",
  freehit:  "Free Hit",
};

const CHIP_COLOR: Record<string, string> = {
  wildcard: "text-violet-400",
  bboost:   "text-emerald-400",
  "3xc":    "text-amber-400",
  freehit:  "text-sky-400",
};

export async function GameweekHistoryWidget({ fplId }: Props) {
  let historyData;
  try {
    historyData = await fetchEntryHistory(fplId);
  } catch {
    return (
      <WidgetCard title="GW History" className="col-span-2">
        <p className="text-white/40 text-sm text-center py-6">Unable to load history</p>
      </WidgetCard>
    );
  }

  const raw: EntryHistoryGW[] = historyData.current;
  const chips = historyData.chips as Array<{ name: string; event: number; time: string }>;

  if (!raw.length) {
    return (
      <WidgetCard title="GW History" className="col-span-2">
        <p className="text-white/40 text-sm text-center py-6">No gameweek data yet</p>
      </WidgetCard>
    );
  }

  // Build chip map: event → chip name
  const chipMap = new Map<number, string>();
  for (const c of chips) {
    chipMap.set(c.event, c.name);
  }

  // Build entries for the chart
  const history: GWHistoryEntry[] = raw.map((gw) => ({
    event:          gw.event,
    points:         gw.points,
    totalPoints:    gw.total_points,
    rank:           gw.rank ?? gw.rank_sort ?? 0,
    transfers:      gw.event_transfers,
    transfersCost:  gw.event_transfers_cost,
    pointsOnBench:  gw.points_on_bench,
    chipUsed:       chipMap.get(gw.event),
  }));

  // Stats
  const total   = history.reduce((s, h) => s + h.points, 0);
  const avg     = Math.round(total / history.length);
  const best    = history.reduce((a, b) => (a.points >= b.points ? a : b));
  const worst   = history.reduce((a, b) => (a.points <= b.points ? a : b));

  // Chips used
  const chipsUsed = chips.filter((c) => c.event > 0);

  return (
    <WidgetCard title="GW History" className="col-span-2 p-6">
      {/* Stat row */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <StatCard icon={<Hash className="w-3.5 h-3.5 text-white/40" />}  label="Avg"       value={avg}            />
        <StatCard icon={<Award className="w-3.5 h-3.5 text-emerald-400" />} label={`Best GW${best.event}`}  value={best.points}  accent="text-emerald-400" />
        <StatCard icon={<TrendingDown className="w-3.5 h-3.5 text-red-400" />} label={`Worst GW${worst.event}`} value={worst.points} accent="text-red-400" />
        <StatCard icon={<TrendingUp className="w-3.5 h-3.5 text-violet-400" />} label="Total"     value={total}          accent="text-violet-400" />
      </div>

      {/* Chart */}
      <GameweekHistoryChart history={history} avgPoints={avg} />

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 px-1">
        {[
          { color: "bg-emerald-500", label: "70+" },
          { color: "bg-violet-400",  label: "50-69" },
          { color: "bg-blue-400",    label: "35-49" },
          { color: "bg-red-400",     label: "<35" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-sm ${l.color} opacity-80`} />
            <span className="text-[10px] text-white/30">{l.label}</span>
          </div>
        ))}
        {chipsUsed.length > 0 && (
          <div className="ml-auto flex items-center gap-1 flex-wrap justify-end">
            {chipsUsed.map((c) => (
              <span
                key={c.name}
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white/10 bg-white/5 ${CHIP_COLOR[c.name] ?? "text-white/50"}`}
              >
                {CHIP_DISPLAY[c.name] ?? c.name} GW{c.event}
              </span>
            ))}
          </div>
        )}
      </div>
    </WidgetCard>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent = "text-white",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-white/3 border border-white/5 px-2.5 py-2">
      <div className="flex items-center gap-1">
        {icon}
        <span className="text-[10px] text-white/40 truncate">{label}</span>
      </div>
      <span className={`text-lg font-black leading-none ${accent}`}>{value}</span>
    </div>
  );
}

export function GameweekHistorySkeleton() {
  return (
    <WidgetCard title="GW History" className="col-span-2">
      <div className="grid grid-cols-4 gap-2 mb-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-white/5 animate-pulse" />
        ))}
      </div>
      <div className="h-40 rounded-xl bg-white/5 animate-pulse" />
    </WidgetCard>
  );
}
