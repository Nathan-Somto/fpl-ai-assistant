"use client";

import { useState } from "react";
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
import type { ProcessedTeamData } from "@/services/fpl/types";
import { SortablePlayerSlot } from "./SortablePlayerSlot";

interface BenchRowProps {
  teamData: ProcessedTeamData;
}

export function BenchRow({ teamData }: BenchRowProps) {
  const bench = teamData.players.slice(11, 15);
  // Same reasoning as PitchView's SortableRow: the parent keys this component by
  // fplId, so a genuinely new team remounts it fresh rather than needing an effect.
  const [order, setOrder] = useState(bench);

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

  return (
    <div className="py-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={order.map((p) => p.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex justify-center gap-4">
            {order.map((p, i) => (
              <div key={p.id} className="flex flex-col items-center gap-1">
                <span className="font-mono text-white/30 text-[9px] font-semibold">{i + 1}</span>
                <SortablePlayerSlot player={p} isBench />
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
