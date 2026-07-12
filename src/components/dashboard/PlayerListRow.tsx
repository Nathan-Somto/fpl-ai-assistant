"use client";

import { useState } from "react";
import type { ProcessedPlayer } from "@/services/fpl/types";
import { PlayerDetailDialog } from "@/components/dashboard/PlayerDetailDialog";

interface PlayerListRowProps {
  player: ProcessedPlayer;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  children: React.ReactNode;
}

/** Wraps a recommendation row (Captaincy / Best to Buy / Differentials) so tapping it
 *  opens the same PlayerDetailDialog used by the pitch — one modal, everywhere. */
export function PlayerListRow({ player, isCaptain, isViceCaptain, children }: PlayerListRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="w-full text-left">
        {children}
      </button>
      <PlayerDetailDialog player={player} isCaptain={isCaptain} isViceCaptain={isViceCaptain} open={open} onOpenChange={setOpen} />
    </>
  );
}
