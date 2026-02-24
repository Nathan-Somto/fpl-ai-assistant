"use client";

import { useState } from "react";

const POS_COLORS: Record<string, string> = {
  GKP: "text-amber-400 bg-amber-500/15 border-amber-500/30",
  DEF: "text-blue-400 bg-blue-500/15 border-blue-500/30",
  MID: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
  FWD: "text-red-400 bg-red-500/15 border-red-500/30",
};

interface DifferentialPlayerData {
  id: number;
  webName: string;
  teamShort: string;
  position: string;
  posId: number;
  price: number;
  ownership: number;
  form: number;
  ep: number;
  totalPoints: number;
}

export function DifferentialFinderClient({ players }: { players: DifferentialPlayerData[] }) {
  const [filter, setFilter] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState(15);

  const filtered = players
    .filter((p) => filter === "All" || p.position === filter)
    .filter((p) => p.price <= maxPrice);

  const positions = ["All", "GKP", "DEF", "MID", "FWD"];

  return (
    <div className="px-4 py-3 space-y-3">
      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-1">
          {positions.map((pos) => (
            <button
              key={pos}
              onClick={() => setFilter(pos)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                filter === pos
                  ? "text-white"
                  : "bg-white/3 border-white/10 text-white/50 hover:text-white"
              }`}
              style={filter === pos ? { background: "var(--accent-primary)", borderColor: "var(--accent-primary)" } : undefined}
            >
              {pos}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-white/40 text-[10px]">Max £</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded text-white text-[10px] px-1.5 py-0.5 focus:outline-none"
          >
            {[6, 7, 8, 9, 10, 11, 12, 15].map((v) => (
              <option key={v} value={v}>{v.toFixed(1)}m</option>
            ))}
          </select>
        </div>
      </div>

      {/* Players */}
      <div className="space-y-2 overflow-y-auto max-h-72">
        {filtered.length === 0 && (
          <p className="text-white/30 text-xs text-center py-4">No differentials found</p>
        )}
        {filtered.map((p) => (
          <div
            key={p.id}
            className="rounded-lg bg-white/3 border border-white/5 px-3 py-2 space-y-1"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold uppercase border rounded px-1 py-0.5 ${POS_COLORS[p.position]}`}>
                  {p.position}
                </span>
                <span className="text-white text-xs font-bold">{p.webName}</span>
                <span className="text-white/40 text-[10px]">{p.teamShort}</span>
              </div>
              <span className="text-white/60 text-xs">£{p.price.toFixed(1)}m</span>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="text-amber-400 font-semibold">{p.ownership.toFixed(1)}% owned</span>
              <span className="text-white/50">Form: <span className="text-white font-bold">{p.form.toFixed(1)}</span></span>
              <span className="text-white/50">xP: <span className="text-emerald-400 font-bold">{p.ep.toFixed(1)}</span></span>
              <span className="text-white/50">Total: <span className="text-white font-bold">{p.totalPoints}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
