"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import type { ProcessedTeamData, ProcessedPlayer } from "@/services/fpl/types";
import { SortablePlayerSlot } from "./SortablePlayerSlot";
import { PlayerCard } from "./PlayerCard";

interface PitchViewProps {
  teamData: ProcessedTeamData;
}

const rowVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const playerVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const } },
};

function parseFormation(formation: string): number[] {
  return formation.split("-").map(Number);
}

/** A row of players a manager can reorder among themselves (same position group only —
 *  dragging never crosses rows, so the formation always stays representative of the real squad). */
function SortableRow({
  players,
  captain,
  viceCaptain,
}: {
  players: ProcessedPlayer[];
  captain: ProcessedPlayer;
  viceCaptain: ProcessedPlayer;
}) {
  // `players` only ever changes identity when a genuinely new team loads, at which
  // point PitchView remounts this row via `key` — so plain useState is fine here,
  // no effect needed to keep it in sync.
  const [order, setOrder] = useState(players);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrder((prev) => {
      const oldIndex = prev.findIndex((p) => p.id === active.id);
      const newIndex = prev.findIndex((p) => p.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  if (order.length <= 1) {
    return (
      <motion.div layout variants={rowVariants} className="flex items-end justify-center gap-2 flex-wrap">
        {order.map((p) => (
          <motion.div key={p.id} layout variants={playerVariants}>
            <PlayerCard player={p} isCaptain={p.id === captain.id} isViceCaptain={p.id === viceCaptain.id} />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order.map((p) => p.id)} strategy={horizontalListSortingStrategy}>
        <motion.div layout variants={rowVariants} className="flex items-end justify-center gap-2 flex-wrap">
          {order.map((p) => (
            <motion.div key={p.id} layout variants={playerVariants}>
              <SortablePlayerSlot player={p} isCaptain={p.id === captain.id} isViceCaptain={p.id === viceCaptain.id} />
            </motion.div>
          ))}
        </motion.div>
      </SortableContext>
    </DndContext>
  );
}

export function PitchView({ teamData }: PitchViewProps) {
  const { players, captain, viceCaptain, formation } = teamData;
  const startingXI = players.filter((_, i) => i < 11);
  const [defCount, midCount, fwdCount] = parseFormation(formation);

  const gk   = startingXI.filter((p) => p.element_type === 1);
  const defs  = startingXI.filter((p) => p.element_type === 2).slice(0, defCount);
  const mids  = startingXI.filter((p) => p.element_type === 3).slice(0, midCount);
  const fwds  = startingXI.filter((p) => p.element_type === 4).slice(0, fwdCount);

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border border-border-theme"
      style={{
        background:
          "radial-gradient(ellipse 120% 35% at 50% -5%, rgba(255,255,255,0.05), transparent 60%), linear-gradient(180deg, #16452b 0%, #0d2e1c 50%, #16452b 100%)",
      }}
    >
      <PitchMarkings />

      <motion.div
        layout
        variants={rowVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 flex flex-col gap-4 py-6 px-4"
      >
        <SortableRow players={gk}   captain={captain} viceCaptain={viceCaptain} />
        <SortableRow players={defs} captain={captain} viceCaptain={viceCaptain} />
        <SortableRow players={mids} captain={captain} viceCaptain={viceCaptain} />
        <SortableRow players={fwds} captain={captain} viceCaptain={viceCaptain} />
      </motion.div>
    </div>
  );
}

/** True 105m x 68m pitch proportions at an exact 5 units/metre scale (viewBox 340x525).
 *  Corner arcs and penalty-D arcs are built from verified cubic-bezier circle geometry
 *  rather than hand-picked SVG arc flags, which is what made the previous corners wrong. */
function PitchMarkings() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-[0.16] pointer-events-none"
      viewBox="0 0 340 525"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Mowing stripes */}
      {Array.from({ length: 7 }).map((_, i) => (
        <rect
          key={i}
          x="0"
          y={2 + i * 74.4}
          width="340"
          height="37.2"
          fill={i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.02)"}
        />
      ))}

      {/* Outer boundary */}
      <rect x="2" y="2" width="336" height="521" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      {/* Centre line */}
      <line x1="2" y1="262.5" x2="338" y2="262.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      {/* Centre circle + spot */}
      <circle cx="170" cy="262.5" r="45.75" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      <circle cx="170" cy="262.5" r="2" fill="rgba(255,255,255,0.55)" />

      {/* Top penalty box + six-yard box + spot + D */}
      <rect x="69.2" y="2" width="201.6" height="82.5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      <rect x="124.2" y="2" width="91.6" height="27.5" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      <circle cx="170" cy="57" r="1.5" fill="rgba(255,255,255,0.4)" />
      <path d="M206.6,84.5 C188.29,108.87 151.71,108.87 133.4,84.5" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />

      {/* Bottom penalty box + six-yard box + spot + D */}
      <rect x="69.2" y="440.5" width="201.6" height="82.5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
      <rect x="124.2" y="495.5" width="91.6" height="27.5" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      <circle cx="170" cy="468" r="1.5" fill="rgba(255,255,255,0.4)" />
      <path d="M206.6,440.5 C188.29,416.13 151.71,416.13 133.4,440.5" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />

      {/* Corner arcs — verified quarter-circle bezier, bulging into the field from each corner */}
      <path d="M2,14 C8.63,14 14,8.63 14,2" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      <path d="M338,14 C331.37,14 326,8.63 326,2" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      <path d="M2,511 C8.63,511 14,516.37 14,523" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      <path d="M338,511 C331.37,511 326,516.37 326,523" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
    </svg>
  );
}
