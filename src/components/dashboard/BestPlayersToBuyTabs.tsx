"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { ProcessedPlayer } from "@/services/fpl/types";
import { PlayerListRow } from "@/components/dashboard/PlayerListRow";

export interface BuyCandidate {
  player: ProcessedPlayer;
  position: "GKP" | "DEF" | "MID" | "FWD";
  price: number;
  score: number;
}

const TABS: BuyCandidate["position"][] = ["GKP", "DEF", "MID", "FWD"];

export function BestPlayersToBuyTabs({ candidates }: { candidates: BuyCandidate[] }) {
  const [tab, setTab] = useState<BuyCandidate["position"]>("MID");
  const shown = candidates.filter((c) => c.position === tab).slice(0, 5);

  return (
    <div>
      <div className="relative flex rounded-full border border-border-theme p-0.5 mb-2.5">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="relative z-10 flex-1 rounded-full py-1 text-center text-[10px] font-mono font-semibold transition-colors"
          >
            {tab === t && (
              <motion.span
                layoutId="buy-tab-pill"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 -z-10 rounded-full bg-accent-primary"
              />
            )}
            <span className={tab === t ? "text-white" : "text-white/45"}>{t}</span>
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {shown.map((c, i) => (
          <PlayerListRow key={c.player.id} player={c.player}>
            <div className="flex items-center gap-2 py-1">
              <span className="font-mono text-white/30 text-[10px] font-black w-3 shrink-0">{i + 1}</span>
              <span className="flex-1 min-w-0 text-white text-xs font-bold truncate">
                {c.player.web_name} <span className="text-white/40 font-normal">{c.player.team_short_name}</span>
              </span>
              <span className="font-mono text-white/50 text-[10px] shrink-0">£{c.price.toFixed(1)}m</span>
            </div>
          </PlayerListRow>
        ))}
        {shown.length === 0 && <p className="text-white/30 text-xs">No standout targets</p>}
      </div>
    </div>
  );
}
