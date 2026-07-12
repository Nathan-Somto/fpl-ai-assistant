"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { ProcessedPlayer } from "@/services/fpl/types";
import { PlayerDetailDialog } from "@/components/dashboard/PlayerDetailDialog";

interface PlayerCardProps {
  player: ProcessedPlayer;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  isBench?: boolean;
}

const POSITION_COLORS: Record<number, { stripe: string; label: string; text: string }> = {
  1: { stripe: "bg-amber-400/70",   label: "GK",  text: "text-amber-300/80" },
  2: { stripe: "bg-sky-400/70",     label: "DEF", text: "text-sky-300/80" },
  3: { stripe: "bg-emerald-400/70", label: "MID", text: "text-emerald-300/80" },
  4: { stripe: "bg-rose-400/70",    label: "FWD", text: "text-rose-300/80" },
};

function getJerseyUrl(teamCode: number, isGk: boolean) {
  const type = isGk ? "_1" : "";
  return `https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_${teamCode}${type}-110.png`;
}

/** Presentational marker — hover preview + tap-to-inspect (opens the shared PlayerDetailDialog).
 *  Drag is handled by the dnd-kit wrapper (SortablePlayerSlot) one level up; this component
 *  knows nothing about it. The pitch marker still shows the jersey — only the detail modal
 *  switched to the player's official photo. */
export function PlayerCard({ player, isCaptain, isViceCaptain, isBench }: PlayerCardProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const pos = POSITION_COLORS[player.element_type] ?? POSITION_COLORS[3];
  const jerseyUrl = getJerseyUrl(player.team_code, player.element_type === 1);

  const ringShadow = isCaptain
    ? "0 0 0 1.5px var(--floodlight)"
    : isViceCaptain
    ? "0 0 0 1.5px rgba(255,255,255,0.35)"
    : undefined;

  return (
    <>
      <div
        className={`relative flex flex-col items-center gap-0.5 ${isBench ? "opacity-70" : ""}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          onClick={() => setOpen(true)}
          className="relative w-14 rounded-lg overflow-hidden bg-black/25 border border-white/10 cursor-pointer transition-all duration-200 hover:scale-[1.06] hover:-translate-y-0.5 hover:border-white/30"
          style={{ boxShadow: ringShadow }}
        >
          <div className={`h-0.5 w-full ${pos.stripe}`} />

          <div className="flex justify-center pt-1.5 pb-0.5">
            <Image
              src={jerseyUrl}
              alt={player.team_short_name}
              width={36}
              height={40}
              className="drop-shadow-lg object-contain pointer-events-none"
              style={{ height: "36px", width: "auto" }}
              unoptimized
              draggable={false}
            />
          </div>

          <div className="mx-1 mb-1 rounded border border-white/10 text-center py-0.5">
            <span className="font-mono text-white text-[11px] font-bold leading-none">
              {player.event_points}
            </span>
            <span className="text-white/40 text-[8px] ml-0.5">pts</span>
          </div>

          {(isCaptain || isViceCaptain) && (
            <span
              className="absolute top-1 right-1 font-mono text-[9px] font-black leading-none"
              style={{ color: isCaptain ? "var(--floodlight)" : "rgba(255,255,255,0.6)" }}
            >
              {isCaptain ? "C" : "V"}
            </span>
          )}

          {/* Injury / suspension / doubt indicator — only shown when there's actually a concern */}
          {player.status !== "a" && (
            <span
              className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full"
              style={{ background: player.status === "d" ? "var(--floodlight)" : "var(--offside)" }}
            />
          )}
        </div>

        <div className="bg-dugout/70 backdrop-blur-sm border border-white/10 rounded px-1.5 py-0.5 w-14 text-center">
          <span className="text-white text-[10px] font-bold leading-none truncate block">
            {player.web_name}
          </span>
          <span className="font-mono text-white/45 text-[8px] leading-none">
            {player.price_formatted}
          </span>
        </div>

        {/* Hover preview — quick glance, distinct from the full tap-to-open dialog */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 whitespace-nowrap rounded-md border border-border-theme bg-dugout px-2.5 py-1.5 pointer-events-none shadow-lg"
            >
              <p className="text-white text-[11px] font-bold leading-tight">{player.web_name}</p>
              <p className="font-mono text-white/50 text-[9px] leading-tight">
                {pos.label} · {player.total_points} pts · Form {player.form}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PlayerDetailDialog player={player} isCaptain={isCaptain} isViceCaptain={isViceCaptain} open={open} onOpenChange={setOpen} />
    </>
  );
}
