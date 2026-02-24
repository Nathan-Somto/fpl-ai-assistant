import { Suspense } from "react";
import { fetchBootstrap, fetchEntry, fetchPicks } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshEntry } from "@/app/actions/fpl-revalidate";
import { TrendingUp, TrendingDown, Banknote, Wallet } from "lucide-react";

interface Props { fplId: number; currentGw: number }

async function TeamValueContent({ fplId, currentGw }: Props) {
  const [bootstrap, entry, picks] = await Promise.all([
    fetchBootstrap(),
    fetchEntry(fplId),
    fetchPicks(fplId, currentGw),
  ]);

  const { entry_history } = picks;
  const squadValue = entry_history.value / 10;
  const bank = entry_history.bank / 10;
  const totalValue = squadValue + bank;

  // Season value change: last_deadline_value (in 0.1m) compared to now
  const startValue = entry.last_deadline_value / 10;
  const seasonChange = totalValue - startValue;

  // Top value players (by now_cost vs purchase price if we had it; use now_cost as proxy)
  const pickedIds = new Set(picks.picks.map((p) => p.element));
  const topPlayers = bootstrap.elements
    .filter((p) => pickedIds.has(p.id))
    .sort((a, b) => b.now_cost - a.now_cost)
    .slice(0, 5)
    .map((p) => ({
      webName: p.web_name,
      price: p.now_cost / 10,
      priceChange: p.cost_change_start / 10,
    }));

  async function handleRefresh() {
    "use server";
    await refreshEntry(String(fplId));
  }

  return (
    <WidgetCard title="Team Value" subtitle="Squad & bank" onRefresh={handleRefresh}>
      <div className="px-4 py-4 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-2">
          <ValueStat icon={<Wallet className="w-3.5 h-3.5" />} label="Total" value={`£${totalValue.toFixed(1)}m`} />
          <ValueStat icon={<TrendingUp className="w-3.5 h-3.5" />} label="Squad" value={`£${squadValue.toFixed(1)}m`} />
          <ValueStat icon={<Banknote className="w-3.5 h-3.5" />} label="Bank" value={`£${bank.toFixed(1)}m`} />
        </div>

        {/* Season change */}
        <div className="rounded-lg bg-white/3 border border-white/5 px-3 py-2.5">
          <p className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Season Value Change</p>
          <div className="flex items-center gap-1.5">
            {seasonChange >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-400" />
            )}
            <span className={`text-base font-black ${seasonChange >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {seasonChange >= 0 ? "+" : ""}£{seasonChange.toFixed(1)}m
            </span>
            <span className="text-white/30 text-xs">since start</span>
          </div>
        </div>

        {/* Top value players */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
            Top Value Players
          </p>
          <div className="space-y-1">
            {topPlayers.map((p) => (
              <div key={p.webName} className="flex items-center justify-between">
                <span className="text-white text-xs">{p.webName}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold ${p.priceChange >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {p.priceChange >= 0 ? "+" : ""}£{p.priceChange.toFixed(1)}m
                  </span>
                  <span className="text-white text-xs font-bold">£{p.price.toFixed(1)}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}

function ValueStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/3 border border-white/5 px-2 py-2 text-center">
      <div className="flex justify-center text-white/40 mb-1">{icon}</div>
      <div className="text-white text-sm font-black leading-tight">{value}</div>
      <div className="text-white/40 text-[10px]">{label}</div>
    </div>
  );
}

export function TeamValueWidget({ fplId, currentGw }: Props) {
  return (
    <Suspense fallback={<TeamValueSkeleton />}>
      <TeamValueContent fplId={fplId} currentGw={currentGw} />
    </Suspense>
  );
}

export function TeamValueSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-4 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-white/5" />
          ))}
        </div>
        <div className="h-14 rounded-lg bg-white/5" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-5 rounded bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
