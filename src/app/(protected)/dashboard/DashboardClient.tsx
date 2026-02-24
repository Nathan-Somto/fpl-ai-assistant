"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { fplApiClient } from "@/services/fpl";
import type { ProcessedTeamData } from "@/services/fpl/types";
import { PitchView } from "@/components/dashboard/PitchView";
import { BenchRow } from "@/components/dashboard/BenchRow";
import { MetricsBar } from "@/components/dashboard/MetricsBar";
import { Loader2, RefreshCw, AlertTriangle, Zap } from "lucide-react";
import { FloatingChatButton } from "@/components/assistant/FloatingChatButton";
import { ChatSheet } from "@/components/assistant/ChatSheet";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";

interface DashboardClientProps {
  initialFplId?: string;
  /** Slot rendered below BenchRow — populated by server with widgets */
  widgetsSlot?: React.ReactNode;
}

export function DashboardClient({ initialFplId, widgetsSlot }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fplId = searchParams.get("fplId") ?? initialFplId ?? "";

  const [teamData, setTeamData] = useState<ProcessedTeamData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputId, setInputId] = useState(fplId);
  const [chatOpen, setChatOpen] = useState(false);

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
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border-theme bg-app-bg/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FplAssistLogo iconSize={20} />
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 flex-1 max-w-xs">
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="Enter FPL ID…"
              className="
                flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg
                px-3 py-1.5 text-sm text-white placeholder-white/30
                focus:outline-none focus:border-accent-primary/60
                transition-colors duration-150
              "
            />
            <button
              type="submit"
              disabled={loading}
              style={{ background: "var(--accent-primary)" }}
              className="
                px-3 py-1.5 rounded-lg text-sm font-semibold text-white
                disabled:opacity-40
                transition-opacity hover:opacity-80 whitespace-nowrap
              "
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Load"}
            </button>
          </form>

          {teamData && (
            <button
              onClick={() => fetchTeam(fplId)}
              disabled={loading}
              title="Refresh"
              className="p-2 rounded-lg border border-white/10 hover:border-white/25 text-white/50 hover:text-white disabled:opacity-40 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          )}
        </div>
      </header>

      <FloatingChatButton onClick={() => setChatOpen(true)} />
      <ChatSheet
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        fplId={teamData ? parseInt(fplId) : null}
      />

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-4">
        {!fplId && !loading && !teamData && (
          <EmptyState onSubmit={handleSubmit} inputId={inputId} setInputId={setInputId} />
        )}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {loading && !teamData && <LoadingSkeleton />}

        {teamData && (
          <>
            {/* Team info bar */}
            <div className="rounded-2xl border border-white/8 bg-white/3 px-4 py-4 flex items-center gap-4">
              {/* Club badge */}
              {teamData.favouriteTeamCode ? (
                <div className="shrink-0 w-12 h-12 flex items-center justify-center">
                  <Image
                    src={`https://resources.premierleague.com/premierleague/badges/t${teamData.favouriteTeamCode}.png`}
                    alt={teamData.favouriteTeamName ?? "Club"}
                    width={48}
                    height={48}
                    unoptimized
                    className="object-contain drop-shadow-lg"
                  />
                </div>
              ) : (
                <div className="shrink-0 w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <span className="text-white/20 text-xl">⚽</span>
                </div>
              )}

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-black tracking-tight text-white truncate">
                    {teamData.teamName}
                  </h1>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-300">
                    {teamData.formation}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  {teamData.managerName && (
                    <span className="text-white/40 text-xs">{teamData.managerName}</span>
                  )}
                  {teamData.favouriteTeamName && (
                    <>
                      <span className="text-white/20 text-xs">·</span>
                      <span className="text-white/40 text-xs">{teamData.favouriteTeamName}</span>
                    </>
                  )}
                </div>
              </div>

              {/* GW badge + live dot */}
              <div className="shrink-0 flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                  <span className="text-white/60 text-xs font-bold tracking-tight">GW</span>
                  <span className="text-white font-black text-sm">{teamData.currentGameweek}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-400 text-[11px] font-medium">Live</span>
                </div>
              </div>
            </div>

            <MetricsBar teamData={teamData} />
            <PitchView teamData={teamData} />
            <BenchRow teamData={teamData} />

            {/* Server-rendered widgets slot */}
            {widgetsSlot}
          </>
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
        <div className="w-20 h-20 rounded-full border border-white/15 flex items-center justify-center"
          style={{ background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)" }}>
          <Zap className="w-8 h-8 text-accent-primary" />
        </div>
        <div className="absolute inset-0 rounded-full animate-ping"
          style={{ background: "color-mix(in srgb, var(--accent-primary) 10%, transparent)" }} />
      </div>
      <div>
        <h2 className="text-2xl font-black tracking-tight">Enter your FPL ID</h2>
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
          className="
            flex-1 bg-white/5 border border-white/15 rounded-xl
            px-4 py-2.5 text-white placeholder-white/25
            focus:outline-none focus:border-accent-primary/70
            transition-colors text-sm
          "
        />
        <button
          type="submit"
          style={{ background: "var(--accent-primary)" }}
          className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-opacity hover:opacity-80"
        >
          Go
        </button>
      </form>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-1 h-20 rounded-xl bg-white/5" />
        ))}
      </div>
      <div className="h-120 rounded-xl bg-white/5" />
      <div className="h-28 rounded-xl bg-white/5" />
    </div>
  );
}
