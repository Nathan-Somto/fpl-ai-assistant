"use client";

import { useState } from "react";
import { EyeOff, Eye } from "lucide-react";

export interface WidgetConfig {
  id: string;
  label: string;
  enabled: boolean;
  size: "small" | "medium" | "large";
  node: React.ReactNode;
}

interface SortableWidgetGridProps {
  initialWidgets: WidgetConfig[];
}

const SIZE_CLASSES: Record<WidgetConfig["size"], string> = {
  small:  "col-span-1",
  medium: "col-span-2",
  large:  "col-span-3",
};

export function SortableWidgetGrid({ initialWidgets }: SortableWidgetGridProps) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(initialWidgets);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const toggleWidget = (id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w))
    );
  };

  const handleDragStart = (id: string) => setDragging(id);
  const handleDragEnd = () => {
    if (dragging && dragOver && dragging !== dragOver) {
      setWidgets((prev) => {
        const arr = [...prev];
        const fromIdx = arr.findIndex((w) => w.id === dragging);
        const toIdx = arr.findIndex((w) => w.id === dragOver);
        const [moved] = arr.splice(fromIdx, 1);
        arr.splice(toIdx, 0, moved);
        return arr;
      });
    }
    setDragging(null);
    setDragOver(null);
  };

  return (
    <div className="space-y-4">
      {/* Widget toggle bar */}
      <div className="flex items-center gap-2 flex-wrap max-w-170 mx-auto justify-center overflow-x-auto">
        {widgets.map((w) => (
          <button
            key={w.id}
            onClick={() => toggleWidget(w.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
              w.enabled
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-white/3 border-white/10 text-white/30"
            }`}
          >
            {w.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {w.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {widgets
          .filter((w) => w.enabled)
          .map((w) => (
            <div
              key={w.id}
              draggable
              onDragStart={() => handleDragStart(w.id)}
              onDragOver={(e) => { e.preventDefault(); setDragOver(w.id); }}
              onDragEnd={handleDragEnd}
              className={`${SIZE_CLASSES[w.size]} transition-opacity ${
                dragging === w.id ? "opacity-40" : ""
              } ${dragOver === w.id && dragging !== w.id ? "ring-2 ring-purple-500/40 rounded-xl" : ""}`}
            >
              {w.node}
            </div>
          ))}
      </div>
    </div>
  );
}

