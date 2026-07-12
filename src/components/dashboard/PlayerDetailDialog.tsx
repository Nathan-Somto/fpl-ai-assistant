"use client";

import Image from "next/image";
import type { ProcessedPlayer } from "@/services/fpl/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface PlayerDetailDialogProps {
  player: ProcessedPlayer;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const POSITION_META: Record<number, { label: string; text: string }> = {
  1: { label: "GK", text: "text-amber-300/80" },
  2: { label: "DEF", text: "text-sky-300/80" },
  3: { label: "MID", text: "text-emerald-300/80" },
  4: { label: "FWD", text: "text-rose-300/80" },
};

function getPhotoUrl(code: number) {
  return `https://resources.premierleague.com/premierleague25/photos/players/110x140/${code}.png`;
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
      <span className="text-white/50 text-xs">{label}</span>
      <span className="text-white text-xs font-semibold">{value}</span>
    </div>
  );
}

/** The one Player Details modal, reused everywhere a player appears — pitch, bench,
 *  Best Captaincy Options, Best Players To Buy, Differential Finder. Shows the player's
 *  official photo rather than a shirt. */
export function PlayerDetailDialog({ player, isCaptain, isViceCaptain, open, onOpenChange }: PlayerDetailDialogProps) {
  const pos = POSITION_META[player.element_type] ?? POSITION_META[3];
  const photoUrl = getPhotoUrl(player.code);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-border-theme bg-dugout text-white max-w-sm p-0 overflow-hidden">
        {/* Hero */}
        <div
          className="relative flex items-end gap-4 px-5 pt-6 pb-4"
          style={{
            background: "linear-gradient(135deg, var(--dugout) 0%, color-mix(in srgb, var(--accent-primary) 30%, var(--dugout)) 100%)",
          }}
        >
          <Image
            src={photoUrl}
            alt={`${player.first_name} ${player.second_name}`}
            width={70}
            height={89}
            className="rounded-md object-cover shrink-0 border border-white/10 shadow-lg"
            unoptimized
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${pos.text}`}>{pos.label}</span>
              {isCaptain && (
                <span
                  className="font-mono text-[10px] font-black rounded px-1"
                  style={{ color: "var(--floodlight)", border: "1px solid var(--floodlight)" }}
                >
                  C
                </span>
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
         {/*  <div
            className="absolute top-4 right-4 w-2 h-2 rounded-full"
            style={{
              background: player.status === "a" ? "var(--turf)" : player.status === "d" ? "var(--floodlight)" : "var(--offside)",
            }}
          /> */}
        </div>

        {/* Stats */}
        <div className="px-5 py-4">
          <StatRow label="GW Points" value={player.event_points} />
          <StatRow label="Total Points" value={player.total_points} />
          <StatRow label="Form" value={player.form} />
          <StatRow label="Points / Game" value={player.points_per_game} />
          <StatRow label="Selected By" value={`${player.selected_by_percent}%`} />
          {player.element_type !== 1 && (
            <>
              <StatRow label="Goals" value={player.goals_scored} />
              <StatRow label="Assists" value={player.assists} />
            </>
          )}
          {player.element_type === 1 && (
            <>
              <StatRow label="Clean Sheets" value={player.clean_sheets} />
              <StatRow label="Saves" value={player.saves} />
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
  );
}
