"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

export interface ProgressionPoint {
  gw: number;
  points: number;
  rank: number;
  band: "good" | "okay" | "bad";
}

const BAND_COLOR: Record<ProgressionPoint["band"], string> = {
  good: "var(--turf)",
  okay: "var(--floodlight)",
  bad: "var(--offside)",
};

const TABS = ["points", "rank"] as const;
type Tab = (typeof TABS)[number];

function formatRank(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}m`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return String(v);
}

const tooltipStyle = {
  background: "var(--dugout)",
  border: "1px solid var(--border-theme)",
  borderRadius: 6,
  fontSize: 11,
  padding: "6px 10px",
};
// recharts' default label/item text colors are dark and unreadable against our dark
// background — set them explicitly rather than relying on its built-in stylesheet.
const tooltipLabelStyle = { color: "rgba(255,255,255,0.5)", marginBottom: 2 };
const tooltipItemStyle = { color: "#ffffff" };

export function GameweekProgressionChart({ data }: { data: ProgressionPoint[] }) {
  const [tab, setTab] = useState<Tab>("points");

  return (
    <div>
      <div className="relative flex rounded-full border border-border-theme p-0.5 mb-2.5 w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="relative z-10 px-4 py-1 text-center text-[10px] font-mono font-semibold transition-colors rounded-full"
          >
            {tab === t && (
              <motion.span
                layoutId="progression-tab-pill"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 -z-10 rounded-full bg-accent-primary"
              />
            )}
            <span className={tab === t ? "text-white" : "text-white/45"}>{t === "points" ? "Points" : "Rank"}</span>
          </button>
        ))}
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          {tab === "points" ? (
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="gw" tickFormatter={(v) => `GW${v}`} tick={{ fontSize: 9, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} width={28} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
                labelFormatter={(v) => `GW${v}`}
                formatter={(value: number) => [`${value} pts`, "Points"]}
              />
              <Bar dataKey="points" radius={[2, 2, 0, 0]}>
                {data.map((d) => (
                  <Cell key={d.gw} fill={BAND_COLOR[d.band]} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="gw" tickFormatter={(v) => `GW${v}`} tick={{ fontSize: 9, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
              <YAxis reversed tickFormatter={formatRank} tick={{ fontSize: 9, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
                labelFormatter={(v) => `GW${v}`}
                formatter={(value: number) => [formatRank(value), "Overall rank"]}
              />
              <Line dataKey="rank" stroke="var(--accent-primary)" strokeWidth={1.5} dot={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
