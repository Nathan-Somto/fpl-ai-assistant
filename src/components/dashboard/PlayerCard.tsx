"use client";

import { useState } from "react";
import Image from "next/image";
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

const POSITION_COLORS: Record<number, { stripe: string; glow: string; label: string; text: string }> = {
  1: { stripe: "from-amber-500 to-amber-700",     glow: "shadow-amber-500/30",   label: "GK",  text: "text-amber-400" },
  2: { stripe: "from-blue-500 to-blue-700",       glow: "shadow-blue-500/30",    label: "DEF", text: "text-blue-400" },
  3: { stripe: "from-emerald-500 to-emerald-700", glow: "shadow-emerald-500/30", label: "MID", text: "text-emerald-400" },
  4: { stripe: "from-red-500 to-red-700",         glow: "shadow-red-500/30",     label: "FWD", text: "text-red-400" },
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

export function PlayerCard({ player, isCaptain, isViceCaptain, isBench }: PlayerCardProps) {
  const [open, setOpen] = useState(false);
  const pos = POSITION_COLORS[player.element_type] ?? POSITION_COLORS[3];
  const jerseyUrl = getJerseyUrl(player.team_code, player.element_type === 1);

  return (
    <>
      <div
        className={`flex flex-col items-center gap-0.5 group cursor-pointer ${
          isBench ? "opacity-70" : ""
        }`}
        onClick={() => setOpen(true)}
      >
        <div
          className={`
            relative w-14 rounded-lg overflow-hidden
            bg-[#0d1f12] border border-white/10 shadow-lg ${pos.glow}
            transition-all duration-200
            hover:scale-105 hover:border-white/30 hover:shadow-xl
          `}
        >
          <div className={`h-0.5 w-full bg-linear-to-r ${pos.stripe}`} />

          <div className="flex justify-center pt-1.5 pb-0.5">
            <Image
              src={jerseyUrl}
              alt={player.team_short_name}
              width={36}
              height={40}
              className="drop-shadow-lg object-contain"
              style={{ height: "36px", width: "auto" }}
              unoptimized
            />
          </div>

          <div className={`mx-1 mb-1 rounded text-center bg-linear-to-r ${pos.stripe} py-0.5`}>
            <span className="text-white text-[11px] font-black leading-none">
              {player.event_points}
            </span>
            <span className="text-white/70 text-[8px] ml-0.5">pts</span>
          </div>

          {(isCaptain || isViceCaptain) && (
            <div
              className={`
                absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black
                ${isCaptain ? "bg-amber-400 text-black" : "bg-white/80 text-black"}
                shadow-lg
              `}
            >
              {isCaptain ? "C" : "V"}
            </div>
          )}
        </div>

        <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded px-1.5 py-0.5 w-14 text-center">
          <span className="text-white text-[10px] font-bold leading-none truncate block">
            {player.web_name}
          </span>
          <span className="text-white/50 text-[8px] leading-none">
            {player.price_formatted}
          </span>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border border-border-theme bg-surface-raised text-white max-w-sm p-0 overflow-hidden">
          {/* Hero */}
          <div
            className="relative flex items-end gap-4 px-5 pt-6 pb-4"
            style={{ background: "linear-gradient(135deg, #0f2610 0%, #1a3a1a 100%)" }}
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
                  <span className="text-[10px] font-black bg-amber-400 text-black rounded px-1">C</span>
                )}
                {isViceCaptain && (
                  <span className="text-[10px] font-black bg-white/80 text-black rounded px-1">V</span>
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
            <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${
              player.status === "a" ? "bg-emerald-400" :
              player.status === "d" ? "bg-amber-400" : "bg-red-400"
            }`} />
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
              <div className="mt-3 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2">
                <p className="text-amber-400 text-[11px] leading-relaxed">{player.news}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
