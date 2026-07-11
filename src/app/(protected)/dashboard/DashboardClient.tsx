"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { fplApiClient } from "@/services/fpl";
import type { ProcessedTeamData } from "@/services/fpl/types";
import { PitchView } from "@/components/dashboard/PitchView";
import { BenchRow } from "@/components/dashboard/BenchRow";
import { Loader2, RefreshCw, AlertTriangle, Zap } from "lucide-react";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";

interface DashboardClientProps {
  initialFplId?: string;
  /** Server-rendered decision tiles (Captain / Transfer / Alert) — left column */
  decisionTilesSlot?: React.ReactNode;
  /** Server-rendered insight widgets (Captaincy / Fixture Difficulty / Best to Buy) — right column */
  insightsSlot?: React.ReactNode;
}

function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return days > 0 ? `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

function useDeadlineCountdown(epochSeconds: number | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!epochSeconds) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [epochSeconds]);

  if (!epochSeconds) return null;
  return formatCountdown(epochSeconds - now / 1000);
}

export function DashboardClient({ initialFplId, decisionTilesSlot, insightsSlot }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fplId = searchParams.get("fplId") ?? initialFplId ?? "";

  const [teamData, setTeamData] = useState<ProcessedTeamData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputId, setInputId] = useState(fplId);
  const [chatOpen, setChatOpen] = useState(false);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`?fplId=${inputId}`);
    fetchTeam(inputId);
  };

  return (
    <div className="min-h-screen bg-app-bg text-white pb-20">
      {/* Header — team identity + deadline live here, nothing else */}
      <header className="sticky top-0 z-20 border-b border-border-theme bg-app-bg/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FplAssistLogo variant="icon" iconSize={20} />
            {teamData && (
              <>
                <span className="text-white/15">/</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  {teamData.favouriteTeamCode && (
                    <Image
                      src={`https://resources.premierleague.com/premierleague/badges/t${teamData.favouriteTeamCode}.png`}
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="shrink-0 object-contain"
                    />
                  )}
                  <span className="font-display text-sm font-bold text-white truncate">{teamData.teamName}</span>
                  <span className="font-mono text-[10px] text-white/40 shrink-0">{teamData.formation}</span>
                </div>
              </>
            )}
          </div>

          {teamData ? (
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs text-white/60">
                <span className="text-white/40">GW{teamData.currentGameweek}</span>
                {deadline && (
                  <>
                    <span className="text-white/20">·</span>
                    {teamData.isGameweekLive ? (
                      <span className="flex items-center gap-1.5 text-turf">
                        <span className="live-pulse h-1.5 w-1.5 rounded-full bg-turf" />
                        Live
                      </span>
                    ) : (
                      <span>{deadline}</span>
                    )}
                  </>
                )}
              </div>
              <button
                onClick={() => fetchTeam(fplId)}
                disabled={loading}
                title="Refresh"
                className="p-2 rounded-md border border-border-theme hover:border-white/25 text-white/50 hover:text-white disabled:opacity-40 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-2 flex-1 max-w-xs">
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder="Enter FPL ID…"
                className="flex-1 min-w-0 bg-surface-raised border border-border-theme rounded-md px-3 py-1.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-accent-primary transition-colors duration-150"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-3 py-1.5 rounded-md text-sm font-semibold text-white bg-accent-primary disabled:opacity-40 transition-opacity hover:opacity-80 whitespace-nowrap"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Load"}
              </button>
            </form>
          )}
        </div>
      </header>

 

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-5">
        {!fplId && !loading && !teamData && (
          <EmptyState onSubmit={handleSubmit} inputId={inputId} setInputId={setInputId} />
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
            className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_300px] gap-5 items-start"
          >
            {/* Decisions — left column */}
            <div className="space-y-3">
              {decisionTilesSlot}
            </div>

            {/* Your Team — center column */}
            <div className="space-y-3">
              <PitchView key={fplId} teamData={teamData} />
              <BenchRow key={fplId} teamData={teamData} />
            </div>

            {/* Insights — right column */}
            <div className="space-y-3">
              {insightsSlot}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ onSubmit, inputId, setInputId }: {
  onSubmit: (e: React.FormEvent) => void;
  inputId: string;
  setInputId: (v: string) => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border border-border-theme flex items-center justify-center"
          style={{ background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)" }}>
          <Zap className="w-8 h-8 text-accent-primary" />
        </div>
        <div className="absolute inset-0 rounded-full animate-ping"
          style={{ background: "color-mix(in srgb, var(--accent-primary) 10%, transparent)" }} />
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Enter your FPL ID</h2>
        <p className="text-white/40 text-sm mt-1">
          Find it at fantasy.premierleague.com → My Team → URL
        </p>
      </div>
      <form onSubmit={onSubmit} className="flex gap-2 w-full max-w-xs">
        <input
          type="text"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          placeholder="e.g. 1234567"
          className="flex-1 bg-surface-raised border border-border-theme rounded-md px-4 py-2.5 text-white placeholder-white/25 focus:outline-none focus:border-accent-primary transition-colors text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-md font-semibold text-sm text-white bg-accent-primary transition-opacity hover:opacity-80"
        >
          Go
        </button>
      </form>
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
