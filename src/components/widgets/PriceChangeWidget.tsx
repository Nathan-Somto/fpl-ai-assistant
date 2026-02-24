import { Suspense } from "react";
import { fetchBootstrap } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";
import { TrendingUp, TrendingDown } from "lucide-react";

async function PriceChangeContent() {
  const bootstrap = await fetchBootstrap();

  const players = bootstrap.elements
    .map((p) => {
      const team = bootstrap.teams.find((t) => t.id === p.team);
      const pos = bootstrap.element_types.find((e) => e.id === p.element_type);
      const net = p.transfers_in_event - p.transfers_out_event;
      // FPL price change algorithm: rough estimate using net transfers vs ownership
      const ownership = parseFloat(p.selected_by_percent) / 100;
      const totalPlayers = bootstrap.total_players;
      const netPct = net / (ownership * totalPlayers);
      const predictedRise = netPct > 0.06;
      const predictedFall = netPct < -0.06;
      return {
        id: p.id,
        webName: p.web_name,
        teamShort: team?.short_name ?? "",
        position: pos?.singular_name_short ?? "",
        price: p.now_cost / 10,
        transfersIn: p.transfers_in_event,
        transfersOut: p.transfers_out_event,
        net,
        ownership: parseFloat(p.selected_by_percent),
        priceChangeSeason: p.cost_change_start / 10,
        predictedRise,
        predictedFall,
        netPct,
      };
    });

  const risers = players
    .filter((p) => p.predictedRise)
    .sort((a, b) => b.netPct - a.netPct)
    .slice(0, 8);

  const fallers = players
    .filter((p) => p.predictedFall)
    .sort((a, b) => a.netPct - b.netPct)
    .slice(0, 8);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard
      title="Price Change Predictor"
      subtitle="Based on GW transfer activity"
      onRefresh={handleRefresh}
      className="col-span-2"
    >
      <div className="px-4 py-3 space-y-4 overflow-y-auto max-h-80">
        {risers.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Likely to Rise
            </p>
            <div className="space-y-1.5">
              {risers.map((p) => (
                <PriceRow key={p.id} {...p} type="rise" />
              ))}
            </div>
          </section>
        )}
        {fallers.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-2 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" /> Likely to Fall
            </p>
            <div className="space-y-1.5">
              {fallers.map((p) => (
                <PriceRow key={p.id} {...p} type="fall" />
              ))}
            </div>
          </section>
        )}
        {risers.length === 0 && fallers.length === 0 && (
          <p className="text-white/30 text-xs text-center py-6">
            Not enough transfer activity to predict changes yet
          </p>
        )}
      </div>
    </WidgetCard>
  );
}

function PriceRow({
  webName,
  teamShort,
  position,
  price,
  net,
  ownership,
  type,
}: {
  webName: string;
  teamShort: string;
  position: string;
  price: number;
  transfersIn: number;
  transfersOut: number;
  net: number;
  ownership: number;
  type: "rise" | "fall";
}) {
  const isRise = type === "rise";
  const netDisplay = Math.abs(net) >= 1000
    ? `${(Math.abs(net) / 1000).toFixed(0)}k`
    : String(Math.abs(net));

  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/3 border border-white/5 px-3 py-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-white text-xs font-bold">{webName}</span>
          <span className="text-white/40 text-[10px]">{teamShort} · {position} · £{price.toFixed(1)}m</span>
        </div>
        <div className="text-white/30 text-[10px] mt-0.5">
          Net: {isRise ? "+" : "-"}{netDisplay} · {ownership.toFixed(1)}% owned
        </div>
      </div>
      <div className={`shrink-0 text-xs font-black ${isRise ? "text-emerald-400" : "text-red-400"}`}>
        {isRise ? "+£0.1m" : "-£0.1m"}
      </div>
    </div>
  );
}

export function PriceChangeWidget() {
  return (
    <Suspense fallback={<PriceChangeSkeleton />}>
      <PriceChangeContent />
    </Suspense>
  );
}

export function PriceChangeSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden col-span-2 animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-40 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-10 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
