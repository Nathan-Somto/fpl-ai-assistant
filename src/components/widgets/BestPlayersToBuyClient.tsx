"use client";

import { useState, useMemo } from "react";
import { TrendingUp, TrendingDown, Minus, Filter } from "lucide-react";
import { DifficultyDots } from "@/components/widgets/DifficultyIndicator";

export interface BuyCandidate {
  id: number;
  webName: string;
  teamShortName: string;
  position: string;
  nowCost: number;
  form: number;
  pointsPerGame: number;
  selectedBy: number;
  transfersIn: number;
  expectedPoints: number;
  fixtureAvgNext3: number;
  fixtureAvgNext5: number;
  valueScore: number;
  trend: "rising" | "stable" | "falling";
  reasoning: string[];
}

interface Props {
  players: BuyCandidate[];
}

const POSITIONS = ["All", "GKP", "DEF", "MID", "FWD"] as const;
const PRICE_CAPS = [0, 5, 6, 7, 8, 9, 10, 12, 15] as const;

export function BestPlayersToBuyClient({ players }: Props) {
  const [posFilter, setPosFilter] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [maxOwnership, setMaxOwnership] = useState<number>(100);

  const filtered = useMemo(() => {
    return players
      .filter((p) => posFilter === "All" || p.position === posFilter)
      .filter((p) => maxPrice === 0 || p.nowCost <= maxPrice)
      .filter((p) => p.selectedBy <= maxOwnership)
      .slice(0, 15);
  }, [players, posFilter, maxPrice, maxOwnership]);

  return (
    <div className="px-4 py-3 space-y-3">
      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-3 h-3 text-white/30 shrink-0" />
        {/* Position filter */}
        <div className="flex items-center gap-1">
          {POSITIONS.map((pos) => (
            <button
              key={pos}
              onClick={() => setPosFilter(pos)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                posFilter === pos
                  ? ""
                  : "bg-white/3 border-white/10 text-white/40 hover:text-white/60"
              }`}
              style={posFilter === pos ? { background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)", borderColor: "color-mix(in srgb, var(--accent-primary) 40%, transparent)", color: "var(--accent-primary)" } : undefined}
            >
              {pos}
            </button>
          ))}
        </div>
        {/* Price cap */}
        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="bg-white/5 border border-white/10 rounded-lg px-2 py-0.5 text-[10px] text-white/60 focus:outline-none focus:border-purple-500/50"
        >
          <option value={0}>Any price</option>
          {PRICE_CAPS.filter((p) => p > 0).map((p) => (
            <option key={p} value={p}>≤ £{p}m</option>
          ))}
        </select>
        {/* Ownership cap */}
        <select
          value={maxOwnership}
          onChange={(e) => setMaxOwnership(Number(e.target.value))}
          className="bg-white/5 border border-white/10 rounded-lg px-2 py-0.5 text-[10px] text-white/60 focus:outline-none focus:border-purple-500/50"
        >
          <option value={100}>Any ownership</option>
          <option value={5}>≤ 5% (diff)</option>
          <option value={10}>≤ 10%</option>
          <option value={20}>≤ 20%</option>
        </select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-6 text-white/30 text-xs">
          No players match these filters
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((p, i) => (
            <PlayerRow key={p.id} rank={i + 1} player={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function PlayerRow({ rank, player }: { rank: number; player: BuyCandidate }) {
  const [expanded, setExpanded] = useState(false);

  const trendIcon =
    player.trend === "rising" ? (
      <TrendingUp className="w-3 h-3 text-emerald-400" />
    ) : player.trend === "falling" ? (
      <TrendingDown className="w-3 h-3 text-red-400" />
    ) : (
      <Minus className="w-3 h-3 text-white/30" />
    );

  const posColor: Record<string, string> = {
    GKP: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    DEF: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    MID: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    FWD: "text-red-400 bg-red-400/10 border-red-400/20",
  };

  return (
    <div
      className="rounded-xl border border-white/5 bg-white/2 overflow-hidden cursor-pointer hover:border-white/10 transition-colors"
      onClick={() => setExpanded((v) => !v)}
    >
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        {/* Rank */}
        <span className="text-white/20 text-[10px] font-black w-4 shrink-0">{rank}</span>

        {/* Name & team */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-white text-xs font-bold truncate">{player.webName}</span>
            <span className={`text-[9px] font-bold px-1 py-0.5 rounded border ${posColor[player.position] ?? ""}`}>
              {player.position}
            </span>
          </div>
          <span className="text-white/40 text-[10px]">
            {player.teamShortName} · £{player.nowCost.toFixed(1)}m · {player.selectedBy.toFixed(1)}% owned
          </span>
        </div>

        {/* Right stats */}
        <div className="flex items-center gap-2 shrink-0">
          {trendIcon}
          <div className="text-right">
            <div className="text-white text-xs font-bold">xP {player.expectedPoints.toFixed(1)}</div>
            <div className="text-white/40 text-[10px]">form {player.form.toFixed(1)}</div>
          </div>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-3 pb-3 border-t border-white/5 pt-2 space-y-2">
          {/* Fixtures */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/40 w-16 shrink-0">Next 3 GWs</span>
            <DifficultyDots difficulty={Math.round(player.fixtureAvgNext3)} />
            <span className="text-[10px] text-white/40">(avg {player.fixtureAvgNext3.toFixed(1)})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/40 w-16 shrink-0">Next 5 GWs</span>
            <DifficultyDots difficulty={Math.round(player.fixtureAvgNext5)} />
            <span className="text-[10px] text-white/40">(avg {player.fixtureAvgNext5.toFixed(1)})</span>
          </div>
          {/* Reasoning */}
          {player.reasoning.length > 0 && (
            <div className="space-y-0.5">
              {player.reasoning.map((r) => (
                <div key={r} className="flex items-center gap-1.5 text-[10px] text-white/40">
                  <span className="w-1 h-1 rounded-full shrink-0" style={{ background: "color-mix(in srgb, var(--accent-primary) 60%, transparent)" }} />
                  {r}
                </div>
              ))}
            </div>
          )}
          {/* Extra stats */}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <Stat label="PPG" value={player.pointsPerGame.toFixed(1)} />
            <Stat label="Transfers in" value={player.transfersIn >= 1000 ? `${(player.transfersIn / 1000).toFixed(0)}k` : String(player.transfersIn)} />
            <Stat label="Score" value={player.valueScore.toFixed(0)} />
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/3 border border-white/5 px-2 py-1.5 text-center">
      <div className="text-white text-xs font-bold">{value}</div>
      <div className="text-white/35 text-[9px]">{label}</div>
    </div>
  );
}
