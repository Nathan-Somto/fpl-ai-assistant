"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

export interface HelperWidget {
  id: string;
  label: string;
  node: React.ReactNode;
}

const STORAGE_KEY = "fpl_assist_decision_helpers_layout";

interface StoredLayout {
  order: string[];
  hidden: string[];
}

/**
 * Right-column "Decision Helpers" workspace — drag to reorder, click a pill to hide/show,
 * order/visibility persisted to localStorage (same pattern ThemeProvider already uses for
 * preferences). Reordering is list-based (snap-to-position), not free-pixel placement —
 * satisfies "no chaotic free placement" without needing a canvas/grid system.
 */
export function DecisionHelpersGrid({ widgets }: { widgets: HelperWidget[] }) {
  const defaultOrder = widgets.map((w) => w.id);
  const [order, setOrder] = useState<string[]>(defaultOrder);
  const [hidden, setHidden] = useState<string[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredLayout;
      const validIds = new Set(defaultOrder);
      const restoredOrder = parsed.order.filter((id) => validIds.has(id));
      const missing = defaultOrder.filter((id) => !restoredOrder.includes(id));
      setOrder([...restoredOrder, ...missing]);
      setHidden(parsed.hidden.filter((id) => validIds.has(id)));
    } catch {
      // malformed/old storage shape — fall back to defaults, harmless
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (nextOrder: string[], nextHidden: string[]) => {
    setOrder(nextOrder);
    setHidden(nextHidden);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ order: nextOrder, hidden: nextHidden } satisfies StoredLayout));
    } catch {
      // storage unavailable/full — layout just won't persist this session
    }
  };

  const toggle = (id: string) => {
    const nextHidden = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id];
    persist(order, nextHidden);
  };

  const handleDragEnd = () => {
    if (dragging && dragOver && dragging !== dragOver) {
      const arr = [...order];
      const fromIdx = arr.indexOf(dragging);
      const toIdx = arr.indexOf(dragOver);
      arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, dragging);
      persist(arr, hidden);
    }
    setDragging(null);
    setDragOver(null);
  };

  const byId = new Map(widgets.map((w) => [w.id, w]));
  const visibleOrdered = order.map((id) => byId.get(id)).filter((w): w is HelperWidget => !!w && !hidden.includes(w.id));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {order.map((id) => {
          const w = byId.get(id);
          if (!w) return null;
          const isHidden = hidden.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggle(id)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium transition-colors ${
                isHidden ? "bg-white/3 border-border-theme text-white/30" : "bg-turf/10 border-turf/30 text-turf"
              }`}
            >
              {isHidden ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
              {w.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {visibleOrdered.map((w) => (
          <motion.div
            key={w.id}
            layout
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            draggable
            onDragStart={() => setDragging(w.id)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(w.id);
            }}
            onDragEnd={handleDragEnd}
            animate={{ opacity: dragging === w.id ? 0.4 : 1, scale: dragging === w.id ? 0.97 : 1 }}
            className={`card-hover cursor-grab active:cursor-grabbing ${
              dragOver === w.id && dragging !== w.id ? "ring-2 ring-accent-primary/40 rounded-md" : ""
            }`}
          >
            {w.node}
          </motion.div>
        ))}
        {visibleOrdered.length === 0 && <p className="text-white/30 text-xs text-center py-4">All sections hidden</p>}
      </div>
    </div>
  );
}
