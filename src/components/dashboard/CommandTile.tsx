"use client";

import { motion } from "framer-motion";

export type TileTone = "turf" | "floodlight" | "offside" | "accent" | "neutral";

const TONE_VAR: Record<TileTone, string> = {
  turf: "var(--turf)",
  floodlight: "var(--floodlight)",
  offside: "var(--offside)",
  accent: "var(--accent-primary)",
  neutral: "rgba(255,255,255,0.25)",
};

export const tileItemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const } },
};

interface CommandTileProps {
  eyebrow: string;
  tone?: TileTone;
  headline: React.ReactNode;
  support?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** The "desktop widget" archetype — one insight, readable in under two seconds. */
export function CommandTile({ eyebrow, tone = "neutral", headline, support, icon, children, className = "" }: CommandTileProps) {
  return (
    <motion.div
      variants={tileItemVariants}
      className={`card-hover group relative rounded-md border border-border-theme bg-surface-raised/60 pl-3.5 pr-3 py-2.5 overflow-hidden ${className}`}
    >
      <span className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: TONE_VAR[tone] }} />
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-[9px] uppercase tracking-wider text-white/35">{eyebrow}</p>
        {icon && <span className="text-white/30 shrink-0">{icon}</span>}
      </div>
      <div className="font-display text-[15px] font-bold text-white leading-tight truncate mt-1">{headline}</div>
      {support && <p className="text-[11px] text-white/45 mt-0.5 truncate">{support}</p>}
      {children}
    </motion.div>
  );
}

export function CommandTileSkeleton() {
  return (
    <div className="rounded-md border border-border-theme bg-surface-raised/60 pl-3.5 pr-3 py-2.5 animate-pulse space-y-1.5">
      <div className="h-2 w-16 rounded bg-white/10" />
      <div className="h-4 w-24 rounded bg-white/10" />
      <div className="h-2.5 w-20 rounded bg-white/5" />
    </div>
  );
}
