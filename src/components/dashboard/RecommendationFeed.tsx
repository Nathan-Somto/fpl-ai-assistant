"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

export interface Recommendation {
  id: string;
  tone: "turf" | "floodlight" | "offside" | "neutral";
  headline: string;
  /** Short reasoning — always visible, 1–2 lines */
  reasons: string[];
  /** Additional detail revealed behind "Why?" */
  why: string[];
}

const TONE_VAR: Record<Recommendation["tone"], string> = {
  turf: "var(--turf)",
  floodlight: "var(--floodlight)",
  offside: "var(--offside)",
  neutral: "rgba(255,255,255,0.25)",
};

function RecommendationCard({ item }: { item: Recommendation }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="card-hover relative rounded-md border border-border-theme bg-surface-raised/60 pl-3.5 pr-3 py-2.5 overflow-hidden"
    >
      <span className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: TONE_VAR[item.tone] }} />

      <p className="font-display text-[13px] font-bold text-white leading-tight">{item.headline}</p>
      <div className="mt-1 space-y-0.5">
        {item.reasons.map((r, i) => (
          <p key={i} className="text-[11px] text-white/50 leading-snug">
            {r}
          </p>
        ))}
      </div>

      {item.why.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-1.5 flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/35 hover:text-white/60 transition-colors"
          >
            Why?
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="w-3 h-3" />
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 pt-1.5 border-t border-border-theme space-y-0.5">
                  {item.why.map((w, i) => (
                    <p key={i} className="font-mono text-[10px] text-white/45 leading-snug">
                      {w}
                    </p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}

export function RecommendationFeed({ items }: { items: Recommendation[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-md border border-border-theme bg-surface-raised/60 px-3.5 py-3">
        <p className="text-[13px] text-white/60">Your team looks strong this week. No urgent decisions.</p>
      </div>
    );
  }

  return (
    <motion.div layout className="space-y-2.5">
      {items.map((item) => (
        <RecommendationCard key={item.id} item={item} />
      ))}
    </motion.div>
  );
}
