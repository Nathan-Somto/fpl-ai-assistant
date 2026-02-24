import { Suspense } from "react";
import { fetchBootstrap } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";
import { TrendingUp, TrendingDown } from "lucide-react";

async function TransferContent() {
  const bootstrap = await fetchBootstrap();

  const players = bootstrap.elements
    .map((p) => {
      const team = bootstrap.teams.find((t) => t.id === p.team);
      const pos = bootstrap.element_types.find((pos) => pos.id === p.element_type);
      return {
        id: p.id,
        webName: p.web_name,
        teamShort: team?.short_name ?? "",
        position: pos?.singular_name_short ?? "",
        price: p.now_cost / 10,
        transfersIn: p.transfers_in_event,
        transfersOut: p.transfers_out_event,
        net: p.transfers_in_event - p.transfers_out_event,
        form: parseFloat(p.form),
        ownership: parseFloat(p.selected_by_percent),
      };
    });

  const topIn = [...players].sort((a, b) => b.transfersIn - a.transfersIn).slice(0, 8);
  const topOut = [...players].sort((a, b) => b.transfersOut - a.transfersOut).slice(0, 8);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard title="Transfer Trends" subtitle="This GW activity" onRefresh={handleRefresh}>
      <div className="px-4 py-3 space-y-4 overflow-y-auto max-h-80">
        <section>
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Most Transferred In
          </p>
          <div className="space-y-1.5">
            {topIn.map((p, i) => (
              <TransferRow key={p.id} rank={i + 1} {...p} type="in" />
            ))}
          </div>
        </section>
        <section>
          <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-2 flex items-center gap-1">
            <TrendingDown className="w-3 h-3" /> Most Transferred Out
          </p>
          <div className="space-y-1.5">
            {topOut.map((p, i) => (
              <TransferRow key={p.id} rank={i + 1} {...p} type="out" />
            ))}
          </div>
        </section>
      </div>
    </WidgetCard>
  );
}

function TransferRow({
  rank,
  webName,
  teamShort,
  position,
  price,
  transfersIn,
  transfersOut,
  ownership,
  type,
}: {
  rank: number;
  webName: string;
  teamShort: string;
  position: string;
  price: number;
  transfersIn: number;
  transfersOut: number;
  ownership: number;
  form: number;
  type: "in" | "out";
}) {
  const count = type === "in" ? transfersIn : transfersOut;
  const color = type === "in" ? "text-emerald-400" : "text-red-400";
  const k = count >= 1000 ? `${(count / 1000).toFixed(0)}k` : count.toString();

  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/3 border border-white/5 px-3 py-2">
      <span className="text-white/25 text-[10px] font-black w-3">{rank}</span>
      <div className="flex-1 min-w-0">
        <span className="text-white text-xs font-bold">{webName}</span>
        <span className="text-white/40 text-[10px] ml-1">
          {teamShort} · {position} · £{price.toFixed(1)}m
        </span>
      </div>
      <div className="text-right shrink-0">
        <div className={`${color} text-xs font-black`}>
          {type === "in" ? "+" : "-"}{k}
        </div>
        <div className="text-white/30 text-[10px]">{ownership.toFixed(1)}% owned</div>
      </div>
    </div>
  );
}

export function TransferTrendsWidget() {
  return (
    <Suspense fallback={<TransferTrendsSkeleton />}>
      <TransferContent />
    </Suspense>
  );
}

export function TransferTrendsSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-32 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-9 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
