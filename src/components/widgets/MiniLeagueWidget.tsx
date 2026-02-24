import { Suspense } from "react";
import { fetchEntry, fetchLeagueStandings } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshLeague } from "@/app/actions/fpl-revalidate";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

interface Props { fplId: number; leagueId: number }

async function MiniLeagueContent({ fplId, leagueId }: Props) {
  const [entry, league] = await Promise.all([
    fetchEntry(fplId),
    fetchLeagueStandings(leagueId),
  ]);

  const userPoints = entry.summary_overall_points;
  const results = league.standings.results;
  const userResult = results.find((r) => r.entry === fplId);
  if (!userResult) {
    return (
      <WidgetCard title="Mini-League" subtitle={league.league.name}>
        <p className="text-white/40 text-sm text-center py-6">Not found in this league</p>
      </WidgetCard>
    );
  }

  const userIdx = results.findIndex((r) => r.entry === fplId);
  const ahead = results.slice(Math.max(0, userIdx - 3), userIdx);
  const behind = results.slice(userIdx + 1, userIdx + 4);
  const weeklyChange = userResult.last_rank - userResult.rank;

  async function handleRefresh() {
    "use server";
    await refreshLeague(String(leagueId));
  }

  return (
    <WidgetCard
      title="Mini-League"
      subtitle={league.league.name}
      onRefresh={handleRefresh}
    >
      <div className="px-4 py-3 space-y-3">
        {/* Summary */}
        <div className="flex items-center gap-3">
          <div className="flex-1 rounded-lg bg-white/3 border border-white/5 px-3 py-2 text-center">
            <div className="text-white text-xl font-black">{userResult.rank}</div>
            <div className="text-white/40 text-[10px]">Position / {results.length}</div>
          </div>
          <div className="flex-1 rounded-lg bg-white/3 border border-white/5 px-3 py-2 text-center">
            <div className="text-white text-xl font-black">{userPoints}</div>
            <div className="text-white/40 text-[10px]">Total Points</div>
          </div>
          <div className="flex-1 rounded-lg bg-white/3 border border-white/5 px-3 py-2 text-center">
            <div className={`text-xl font-black ${weeklyChange > 0 ? "text-emerald-400" : weeklyChange < 0 ? "text-red-400" : "text-white/40"}`}>
              {weeklyChange > 0 ? `↑${weeklyChange}` : weeklyChange < 0 ? `↓${Math.abs(weeklyChange)}` : "–"}
            </div>
            <div className="text-white/40 text-[10px]">This Week</div>
          </div>
        </div>

        {/* Standings table */}
        <div className="rounded-lg border border-white/10 overflow-hidden divide-y divide-white/5">
          {ahead.map((r) => (
            <StandingRow key={r.entry} result={r} userFplId={fplId} userPoints={userPoints} />
          ))}
          <div className="px-3 py-2 border-l-2" style={{ background: "color-mix(in srgb, var(--accent-primary) 15%, transparent)", borderLeftColor: "var(--accent-primary)" }}>
            <StandingRowContent result={userResult} userPoints={userPoints} isUser />
          </div>
          {behind.map((r) => (
            <StandingRow key={r.entry} result={r} userFplId={fplId} userPoints={userPoints} />
          ))}
        </div>
      </div>
    </WidgetCard>
  );
}

function StandingRow({
  result,
  userPoints,
}: {
  result: {
    rank: number;
    entry: number;
    entry_name: string;
    player_name: string;
    last_rank: number;
    total: number;
    event_total: number;
  };
  userFplId: number;
  userPoints: number;
}) {
  return (
    <div className="px-3 py-2 bg-white/2">
      <StandingRowContent result={result} userPoints={userPoints} />
    </div>
  );
}

function StandingRowContent({
  result,
  userPoints,
  isUser = false,
}: {
  result: {
    rank: number;
    entry_name: string;
    player_name: string;
    last_rank: number;
    total: number;
    event_total: number;
  };
  userPoints: number;
  isUser?: boolean;
}) {
  const change = result.last_rank - result.rank;
  const gap = result.total - userPoints;

  return (
    <div className="flex items-center gap-2">
      <span className={`w-5 text-[10px] font-black shrink-0 ${isUser ? "text-accent-primary" : "text-white/40"}`}>
        {result.rank}
      </span>
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-bold truncate ${isUser ? "text-accent-primary" : "text-white"}`}>
          {result.entry_name}
        </div>
        <div className="text-white/30 text-[10px] truncate">{result.player_name}</div>
      </div>
      <div className="text-right shrink-0">
        <div className={`text-xs font-black ${isUser ? "text-accent-primary" : "text-white"}`}>
          {result.total}
        </div>
        {!isUser && (
          <div className={`text-[10px] ${gap > 0 ? "text-red-400" : "text-emerald-400"}`}>
            {gap > 0 ? `+${gap}` : gap}
          </div>
        )}
      </div>
      <div className="w-4 shrink-0">
        {change > 0 && <ArrowUp className="w-3 h-3 text-emerald-400" />}
        {change < 0 && <ArrowDown className="w-3 h-3 text-red-400" />}
        {change === 0 && <Minus className="w-3 h-3 text-white/20" />}
      </div>
    </div>
  );
}

export function MiniLeagueWidget({ fplId, leagueId }: Props) {
  return (
    <Suspense fallback={<MiniLeagueSkeleton />}>
      <MiniLeagueContent fplId={fplId} leagueId={leagueId} />
    </Suspense>
  );
}

export function MiniLeagueSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 rounded-lg bg-white/5" />
          ))}
        </div>
        <div className="space-y-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-10 rounded bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
