import { Suspense } from "react";
import { fetchBootstrap } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { DifferentialFinderClient } from "@/components/widgets/DifferentialFinderClient";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";

const POSITIONS: Record<number, string> = { 1: "GKP", 2: "DEF", 3: "MID", 4: "FWD" };

async function DifferentialContent() {
  const bootstrap = await fetchBootstrap();

  const players = bootstrap.elements
    .filter(
      (p) =>
        parseFloat(p.selected_by_percent) < 10 &&
        parseFloat(p.form) >= 4 &&
        parseFloat(p.ep_next ?? "0") >= 3
    )
    .map((p) => {
      const team = bootstrap.teams.find((t) => t.id === p.team);
      return {
        id: p.id,
        webName: p.web_name,
        teamShort: team?.short_name ?? "",
        position: POSITIONS[p.element_type] ?? "MID",
        posId: p.element_type,
        price: p.now_cost / 10,
        ownership: parseFloat(p.selected_by_percent),
        form: parseFloat(p.form),
        ep: parseFloat(p.ep_next ?? "0"),
        totalPoints: p.total_points,
      };
    })
    .sort((a, b) => b.form * (10 - b.ownership) - a.form * (10 - a.ownership))
    .slice(0, 30);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard
      title="Differential Finder"
      subtitle="< 10% owned, form ≥ 4.0"
      onRefresh={handleRefresh}
      className="col-span-2"
    >
      <DifferentialFinderClient players={players} />
    </WidgetCard>
  );
}

export function DifferentialFinderWidget() {
  return (
    <Suspense fallback={<DifferentialSkeleton />}>
      <DifferentialContent />
    </Suspense>
  );
}

export function DifferentialSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden col-span-2 animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-36 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
