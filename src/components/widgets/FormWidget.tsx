import { Suspense } from "react";
import { fetchBootstrap, fetchPicks } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshBootstrap } from "@/app/actions/fpl-revalidate";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props { fplId: number; currentGw: number }

async function FormContent({ fplId, currentGw }: Props) {
  const [bootstrap, picks] = await Promise.all([
    fetchBootstrap(),
    fetchPicks(fplId, currentGw),
  ]);

  const userPlayerIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));
  const userPlayers = bootstrap.elements
    .filter((p) => userPlayerIds.has(p.id))
    .map((p) => {
      const team = bootstrap.teams.find((t) => t.id === p.team);
      const form = parseFloat(p.form);
      const trend = form >= 6 ? "rising" : form <= 3 ? "falling" : "stable";
      return {
        id: p.id,
        webName: p.web_name,
        teamShort: team?.short_name ?? "",
        form,
        pointsPerGame: parseFloat(p.points_per_game),
        trend,
      };
    })
    .sort((a, b) => b.form - a.form);

  const hot = userPlayers.filter((p) => p.form >= 6);
  const cold = userPlayers.filter((p) => p.form <= 3);
  const steady = userPlayers.filter((p) => p.form > 3 && p.form < 6);

  async function handleRefresh() {
    "use server";
    await refreshBootstrap();
  }

  return (
    <WidgetCard title="Form Check" subtitle="Your starting XI" onRefresh={handleRefresh}>
      <div className="px-4 py-3 space-y-4 overflow-y-auto max-h-72">
        {hot.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2">
              🔥 Hot (form ≥ 6.0)
            </p>
            <div className="space-y-1.5">
              {hot.map((p) => (
                <FormRow key={p.id} {...p} />
              ))}
            </div>
          </section>
        )}
        {steady.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 mb-2">
              〰 Steady (3.0–6.0)
            </p>
            <div className="space-y-1.5">
              {steady.map((p) => (
                <FormRow key={p.id} {...p} />
              ))}
            </div>
          </section>
        )}
        {cold.length > 0 && (
          <section>
            <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-2">
              ❄️ Cold (form ≤ 3.0)
            </p>
            <div className="space-y-1.5">
              {cold.map((p) => (
                <FormRow key={p.id} {...p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </WidgetCard>
  );
}

function FormRow({
  webName,
  teamShort,
  form,
  pointsPerGame,
  trend,
}: {
  webName: string;
  teamShort: string;
  form: number;
  pointsPerGame: number;
  trend: string;
}) {
  const Icon =
    trend === "rising" ? TrendingUp : trend === "falling" ? TrendingDown : Minus;
  const iconColor =
    trend === "rising"
      ? "text-emerald-400"
      : trend === "falling"
      ? "text-red-400"
      : "text-yellow-400";
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/3 border border-white/5 px-3 py-2">
      <div>
        <span className="text-white text-xs font-bold">{webName}</span>
        <span className="text-white/40 text-[10px] ml-1.5">{teamShort}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-white/50 text-[10px]">{pointsPerGame} ppg</span>
        <span className="text-white text-xs font-black">{form}</span>
        <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
      </div>
    </div>
  );
}

export function FormWidget({ fplId, currentGw }: Props) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <FormContent fplId={fplId} currentGw={currentGw} />
    </Suspense>
  );
}

export function FormSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-9 rounded-lg bg-white/5" />
        ))}
      </div>
    </div>
  );
}
