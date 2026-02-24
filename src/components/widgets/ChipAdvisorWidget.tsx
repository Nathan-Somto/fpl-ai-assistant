import { Suspense } from "react";
import { fetchBootstrap, fetchEntry } from "@/services/fpl/server-fetcher";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { refreshEntry } from "@/app/actions/fpl-revalidate";
import { CheckCircle2, XCircle, Clock, Zap } from "lucide-react";

interface Props { fplId: number }

const CHIP_LABELS: Record<string, string> = {
  wildcard: "Wildcard",
  bboost: "Bench Boost",
  "3xc": "Triple Captain",
  freehit: "Free Hit",
};

const CHIP_LIMITS: Record<string, number> = {
  wildcard: 2,
  bboost: 1,
  "3xc": 1,
  freehit: 1,
};

const CHIP_ICONS: Record<string, string> = {
  wildcard: "🔄",
  bboost: "📈",
  "3xc": "⭐",
  freehit: "🆓",
};

const CHIP_TIPS: Record<string, string> = {
  wildcard: "Use when 4+ players underperform or for a major squad overhaul",
  bboost: "Save for a Double Gameweek when all 15 players have a fixture",
  "3xc": "Play on a reliable captaincy option in a Double Gameweek",
  freehit: "Use in a Blank Gameweek to field a full 11",
};

async function ChipAdvisorContent({ fplId }: Props) {
  const [bootstrap, entry] = await Promise.all([
    fetchBootstrap(),
    fetchEntry(fplId),
  ]);

  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? 1;
  const usedChips = entry.chips ?? [];

  const chipKeys = ["wildcard", "bboost", "3xc", "freehit"] as const;

  const chipStatus = chipKeys.map((key) => {
    const limit = CHIP_LIMITS[key];
    const uses = usedChips.filter((c) => c.name === key);
    const remaining = limit - uses.length;
    return {
      key,
      label: CHIP_LABELS[key],
      icon: CHIP_ICONS[key],
      tip: CHIP_TIPS[key],
      limit,
      remaining,
      available: remaining > 0,
      usedInGws: uses.map((c) => c.event),
    };
  });

  // Blank GW heuristic: upcoming events with very low transfer activity
  const upcomingGWs = bootstrap.events
    .filter((e) => !e.finished && e.id > currentGw)
    .slice(0, 10);
  const blankGWs = upcomingGWs
    .filter((e) => e.transfers_made < 500_000)
    .map((e) => e.id);

  const availableCount = chipStatus.filter((c) => c.available).length;

  async function handleRefresh() {
    "use server";
    await refreshEntry(String(fplId));
  }

  return (
    <WidgetCard
      title="Chip Strategy"
      subtitle={`${availableCount} chip${availableCount !== 1 ? "s" : ""} remaining`}
      onRefresh={handleRefresh}
    >
      <div className="px-4 py-3 space-y-4">
        {/* Chip availability grid */}
        <div className="grid grid-cols-2 gap-2">
          {chipStatus.map((chip) => (
            <div
              key={chip.key}
              className={`rounded-xl border px-3 py-2.5 flex flex-col gap-1 ${
                chip.available
                  ? "bg-emerald-500/5 border-emerald-500/20"
                  : "bg-white/3 border-white/5"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{chip.icon}</span>
                  <span className={`text-[11px] font-bold ${chip.available ? "text-white" : "text-white/30"}`}>
                    {chip.label}
                  </span>
                </div>
                {chip.available ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-white/20 shrink-0" />
                )}
              </div>
              {chip.available ? (
                <span className="text-[10px] text-emerald-400/70 font-medium">
                  {chip.remaining}/{chip.limit} remaining
                </span>
              ) : (
                <span className="text-[10px] text-white/25">
                  Used GW{chip.usedInGws.join(", GW")}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Strategy tips for available chips */}
        {chipStatus.some((c) => c.available) && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
              🎯 Strategy Notes
            </p>
            <div className="space-y-1.5">
              {chipStatus
                .filter((c) => c.available)
                .map((chip) => (
                  <div
                    key={chip.key}
                    className="rounded-lg bg-white/3 border border-white/5 px-3 py-2.5 flex gap-2.5"
                  >
                    <span className="text-base shrink-0 mt-0.5">{chip.icon}</span>
                    <div>
                      <p className="text-white text-[11px] font-bold mb-0.5">{chip.label}</p>
                      <p className="text-white/45 text-[10px] leading-relaxed">{chip.tip}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Used chips summary */}
        {usedChips.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
              Used This Season
            </p>
            <div className="space-y-1">
              {usedChips.map((c) => (
                <div
                  key={`${c.name}-${c.event}`}
                  className="flex items-center justify-between rounded-lg bg-white/2 border border-white/5 px-3 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{CHIP_ICONS[c.name] ?? "🃏"}</span>
                    <span className="text-white/50 text-[11px] font-medium">
                      {CHIP_LABELS[c.name] ?? c.name}
                    </span>
                  </div>
                  <span className="text-white/30 text-[10px]">GW{c.event}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Blank GW warning */}
        {blankGWs.length > 0 && chipStatus.find((c) => c.key === "freehit")?.available && (
          <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 px-3 py-2">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Clock className="w-3 h-3 text-amber-400" />
              <span className="text-amber-400 text-[10px] font-bold uppercase tracking-wide">
                Possible Blank GWs Ahead
              </span>
            </div>
            <p className="text-white/50 text-[10px]">
              GW{blankGWs.slice(0, 3).join(", GW")} — consider saving Free Hit
            </p>
          </div>
        )}

        {chipStatus.every((c) => !c.available) && (
          <div className="rounded-lg bg-white/3 border border-white/5 px-3 py-3 text-center">
            <Zap className="w-5 h-5 text-white/20 mx-auto mb-1" />
            <p className="text-white/30 text-[11px]">All chips used this season</p>
          </div>
        )}
      </div>
    </WidgetCard>
  );
}

export function ChipAdvisorWidget({ fplId }: Props) {
  return (
    <Suspense fallback={<ChipAdvisorSkeleton />}>
      <ChipAdvisorContent fplId={fplId} />
    </Suspense>
  );
}

export function ChipAdvisorSkeleton() {
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-white/10" />
        <div className="h-6 w-6 rounded bg-white/10" />
      </div>
      <div className="px-4 py-3 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-white/5" />
          ))}
        </div>
        <div className="h-24 rounded-lg bg-white/5" />
      </div>
    </div>
  );
}
