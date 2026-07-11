"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ProcessedPlayer } from "@/services/fpl/types";
import { PlayerCard } from "./PlayerCard";

interface SortablePlayerSlotProps {
  player: ProcessedPlayer;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  isBench?: boolean;
}

/** dnd-kit drag wiring lives here, kept separate from PlayerCard's own hover/tap-to-inspect logic. */
export function SortablePlayerSlot({ player, isCaptain, isViceCaptain, isBench }: SortablePlayerSlotProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: player.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 10 : undefined,
        touchAction: "none",
      }}
      {...attributes}
      {...listeners}
    >
      <PlayerCard player={player} isCaptain={isCaptain} isViceCaptain={isViceCaptain} isBench={isBench} />
    </div>
  );
}
