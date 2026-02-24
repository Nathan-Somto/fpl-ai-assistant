import type { ProcessedTeamData } from "@/services/fpl/types";
import { Trophy, TrendingUp, ArrowLeftRight, PoundSterling, Landmark } from "lucide-react";

interface MetricsBarProps {
  teamData: ProcessedTeamData;
}

interface MetricTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}

function MetricTile({ icon, label, value, accent }: MetricTileProps) {
  const isAccent = accent === "accent";
  return (
    <div className={`
      flex-1 min-w-0 flex flex-col items-center gap-1 py-3 px-2 rounded-xl
      bg-black/40 border border-white/10 backdrop-blur-sm
      hover:border-white/20 transition-colors duration-200
    `}>
      <div
        className={`${isAccent ? "" : accent} p-1.5 rounded-lg`}
        style={isAccent ? { background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)" } : undefined}
      >{icon}</div>
      <span
        className={`text-lg font-black tracking-tight ${isAccent ? "" : accent.replace("bg-", "text-").replace("/20", "")}`}
        style={isAccent ? { color: "var(--accent-primary)" } : undefined}
      >
        {value}
      </span>
      <span className="text-white/40 text-[10px] uppercase tracking-wider font-medium text-center leading-tight">
        {label}
      </span>
    </div>
  );
}

export function MetricsBar({ teamData }: MetricsBarProps) {
  const freeTransfers = Math.max(0, 2 - teamData.transfers);

  return (
    <div className="flex gap-2">
      <MetricTile
        icon={<Trophy className="w-3.5 h-3.5 text-amber-400" />}
        label="GW Points"
        value={String(teamData.points)}
        accent="bg-amber-500/20 text-amber-400"
      />
      <MetricTile
        icon={<TrendingUp className="w-3.5 h-3.5 text-accent-primary" />}
        label="Overall Rank"
        value={teamData.rank > 0 ? teamData.rank.toLocaleString() : "—"}
        accent="accent"
      />
      <MetricTile
        icon={<ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />}
        label="Free Transfers"
        value={String(freeTransfers)}
        accent="bg-emerald-500/20 text-emerald-400"
      />
      <MetricTile
        icon={<PoundSterling className="w-3.5 h-3.5 text-sky-400" />}
        label="Team Value"
        value={`£${teamData.totalValue.toFixed(1)}m`}
        accent="bg-sky-500/20 text-sky-400"
      />
      <MetricTile
        icon={<Landmark className="w-3.5 h-3.5 text-pink-400" />}
        label="In Bank"
        value={`£${teamData.bank.toFixed(1)}m`}
        accent="bg-pink-500/20 text-pink-400"
      />
    </div>
  );
}
