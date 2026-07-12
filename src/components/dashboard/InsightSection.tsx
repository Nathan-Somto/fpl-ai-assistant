"use client";

import { motion } from "framer-motion";

interface InsightSectionProps {
  title: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
}

/** Shared shell for the right column's compact "Decision Helpers" sections — hairline, not a card. */
export function InsightSection({ title, children, headerRight }: InsightSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="card-hover rounded-md border border-border-theme"
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-theme">
        <h3 className="font-display text-[13px] font-bold text-white">{title}</h3>
        {headerRight}
      </div>
      <div className="px-3 py-2.5">{children}</div>
    </motion.div>
  );
}
