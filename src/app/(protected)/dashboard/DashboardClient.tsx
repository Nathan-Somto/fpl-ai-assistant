"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { fplApiClient } from "@/services/fpl";
import type { ProcessedTeamData } from "@/services/fpl/types";
import { PitchView } from "@/components/dashboard/PitchView";
import { BenchRow } from "@/components/dashboard/BenchRow";
import { RefreshCw, AlertTriangle, Sparkles } from "lucide-react";

interface DashboardClientProps {
  initialFplId?: string;
  /** Server-rendered key metrics row (typography only, no cards) */
  keyMetricsSlot?: React.ReactNode;
  /** Server-rendered decision tiles — "This Week" left column */
  decisionTilesSlot?: React.ReactNode;
  /** Server-rendered decision-helper widgets — right column */
  insightsSlot?: React.ReactNode;
  /** Server-rendered chip strategy state — below the main dashboard */
  chipStrategySlot?: React.ReactNode;
  /** Server-rendered gameweek progression chart — below chip strategy */
  gameweekProgressionSlot?: React.ReactNode;
  /** Server-rendered fixture difficulty section — below gameweek progression, intentionally last */
  fixtureDifficultySlot?: React.ReactNode;
}

/** Matches the spec's own example format: "2d 13h 24m" — day/hour/minute, no seconds. */
function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function useDeadlineCountdown(epochSeconds: number | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!epochSeconds) return;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [epochSeconds]);

  if (!epochSeconds) return null;
  return formatCountdown(epochSeconds - now / 1000);
}

export function DashboardClient({
  initialFplId,
  keyMetricsSlot,
  decisionTilesSlot,
  insightsSlot,
  chipStrategySlot,
  gameweekProgressionSlot,
  fixtureDifficultySlot,
}: DashboardClientProps) {
  const searchParams = useSearchParams();
  const fplId = searchParams.get("fplId") ?? initialFplId ?? "";

  const [teamData, setTeamData] = useState<ProcessedTeamData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deadline = useDeadlineCountdown(teamData?.nextDeadlineEpoch ?? null);

  const fetchTeam = useCallback(async (id: string) => {
    if (!id || isNaN(Number(id))) return;
    setLoading(true);
    setError(null);
    const result = await fplApiClient.getProcessedTeamData(parseInt(id));
    if (result.error || !result.data) {
      setError(result.error ?? "Failed to load team data.");
    } else {
      setTeamData(result.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fplId) { void fetchTeam(fplId); }
  }, [fplId, fetchTeam]);

  return (
    <div className="min-h-screen bg-app-bg text-white pb-20">
      {/* Header — screen title + GW badge on the left, countdown + refresh on the right.
          No bottom border (more whitespace); the product logo now lives in the sidebar. */}
      <header className="sticky top-0 z-20 bg-app-bg/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="font-display text-base font-bold text-white">Dashboard</h1>
            {teamData && (
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border-theme text-white/60">
                GW{teamData.currentGameweek}
              </span>
            )}
          </div>

          {teamData && (
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs text-white/60">
                {teamData.seasonState === "off" ? (
                  <span className="text-white/40">Off-season</span>
                ) : deadline ? (
                  teamData.isGameweekLive ? (
                    <span className="flex items-center gap-1.5 text-turf">
                      <span className="live-pulse h-1.5 w-1.5 rounded-full bg-turf" />
                      Live
                    </span>
                  ) : (
                    <span>{teamData.seasonState === "pre" ? "Season starts in " : "Deadline in "}{deadline}</span>
                  )
                ) : (
                  <span className="text-white/30">—</span>
                )}
              </div>
              <button
                onClick={() => fetchTeam(fplId)}
                disabled={loading}
                title="Refresh"
                className="p-2 rounded-md border border-border-theme bg-surface-raised/40 hover:bg-surface-raised hover:border-white/25 text-white/50 hover:text-white disabled:opacity-40 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* AI assistant trigger — small, subtle, floating; panel not wired yet. Sits above BottomTabNav (h-16). */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-20 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-border-theme bg-surface-raised/90 backdrop-blur-xl text-accent-primary transition-colors"
      >
        <span className="absolute inset-0 rounded-full bg-accent-primary/30 animate-ping" />
        <Sparkles className="w-4 h-4 relative" fill="currentColor" />
      </motion.button>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-5">
        {!fplId && !loading && !teamData && (
          <p className="text-center text-white/30 text-sm py-20">No team ID provided.</p>
        )}

        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-offside/30 bg-offside/10 px-4 py-3 text-sm text-offside">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {loading && !teamData && <LoadingSkeleton />}

        {teamData && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {keyMetricsSlot}

            <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_300px] gap-5 items-start">
              {/* This Week — left column (the only visible column label, per spec) */}
              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/35">This Week</p>
                {decisionTilesSlot}
              </div>

              {/* My Team — center column (no visible label). Club badge + team name live here, per spec. */}
              <div className="space-y-3">
                <div className="space-y-1 mx-auto flex justify-center flex-col text-center">
                  {teamData.favouriteTeamCode && (
                    <Image
                      src={`https://resources.premierleague.com/premierleague/badges/t${teamData.favouriteTeamCode}.png`}
                      alt=""
                      width={36}
                      height={36}
                      unoptimized
                      className="object-contain mx-auto block"
                    />
                  )}
                  <h2 className="font-display text-lg font-bold text-white truncate">{teamData.teamName}</h2>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">{teamData.formation}</p>
                </div>
                <PitchView key={fplId} teamData={teamData} />
                <BenchRow key={fplId} teamData={teamData} />
              </div>

              {/* Decision Helpers — right column (no visible label) */}
              <div className="space-y-3">
                {insightsSlot}
              </div>
            </div>

            {chipStrategySlot}
            {gameweekProgressionSlot}
            {fixtureDifficultySlot}
          </motion.div>
        )}
      </main>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_300px] gap-5 animate-pulse">
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 rounded-md bg-surface-raised" />
        ))}
      </div>
      <div className="space-y-3">
        <div className="h-100 rounded-lg bg-surface-raised" />
        <div className="h-24 rounded-lg bg-surface-raised" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-28 rounded-md bg-surface-raised" />
        ))}
      </div>
    </div>
  );
}
