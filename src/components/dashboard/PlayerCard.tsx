"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { ProcessedPlayer } from "@/services/fpl/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
      <span className="text-white/50 text-xs">{label}</span>
      <span className="text-white text-xs font-semibold">{value}</span>
    </div>
  );
}

/** Presentational marker — hover preview + tap-to-inspect. Drag is handled by the
 *  dnd-kit wrapper (SortablePlayerSlot) one level up; this component knows nothing about it. */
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border border-border-theme bg-surface-raised text-white max-w-sm p-0 overflow-hidden">
          {/* Hero */}
          <div
            className="relative flex items-end gap-4 px-5 pt-6 pb-4"
            style={{
              background:
                "linear-gradient(135deg, var(--dugout) 0%, color-mix(in srgb, var(--accent-primary) 30%, var(--dugout)) 100%)",
            }}
          >
            <Image
              src={jerseyUrl}
              alt={player.team_short_name}
              width={64}
              height={72}
              className="drop-shadow-2xl object-contain shrink-0"
              unoptimized
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${pos.text}`}>
                  {pos.label}
                </span>
                {isCaptain && (
                  <span className="font-mono text-[10px] font-black rounded px-1" style={{ color: "var(--floodlight)", border: "1px solid var(--floodlight)" }}>C</span>
                )}
                {isViceCaptain && (
                  <span className="font-mono text-[10px] font-black rounded px-1 text-white/60 border border-white/30">V</span>
                )}
              </div>
              <DialogHeader>
                <DialogTitle className="text-white text-left text-base font-black leading-tight">
                  {player.first_name} {player.second_name}
                </DialogTitle>
              </DialogHeader>
              <p className="text-white/50 text-xs mt-0.5">
                {player.team_name} · {player.price_formatted}
              </p>
            </div>

            {/* Availability dot */}
            <div
              className="absolute top-4 right-4 w-2 h-2 rounded-full"
              style={{
                background:
                  player.status === "a" ? "var(--turf)" : player.status === "d" ? "var(--floodlight)" : "var(--offside)",
              }}
            />
          </div>

          {/* Stats */}
          <div className="px-5 py-4">
            <StatRow label="GW Points"     value={player.event_points} />
            <StatRow label="Total Points"  value={player.total_points} />
            <StatRow label="Form"          value={player.form} />
            <StatRow label="Points / Game" value={player.points_per_game} />
            <StatRow label="Selected By"   value={`${player.selected_by_percent}%`} />
            {player.element_type !== 1 && (
              <>
                <StatRow label="Goals"   value={player.goals_scored} />
                <StatRow label="Assists" value={player.assists} />
              </>
            )}
            {player.element_type === 1 && (
              <>
                <StatRow label="Clean Sheets" value={player.clean_sheets} />
                <StatRow label="Saves"        value={player.saves} />
              </>
            )}
            <StatRow label="Bonus" value={player.bonus} />
            {player.news && (
              <div className="mt-3 rounded-lg bg-floodlight/10 border border-floodlight/25 px-3 py-2">
                <p className="text-floodlight text-[11px] leading-relaxed">{player.news}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
