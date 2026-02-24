"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

export interface GWHistoryEntry {
  event: number;
  points: number;
  totalPoints: number;
  rank: number;
  transfers: number;
  transfersCost: number;
  pointsOnBench: number;
  chipUsed?: string;
}

interface Props {
  history: GWHistoryEntry[];
  avgPoints: number;
}

const CHIP_LABEL: Record<string, string> = {
  wildcard: "WC",
  bboost: "BB",
  "3xc": "TC",
  freehit: "FH",
};

function barColor(points: number): string {
  if (points >= 70) return "#22c55e";  // emerald
  if (points >= 50) return "#a78bfa";  // purple
  if (points >= 35) return "#60a5fa";  // blue
  return "#f87171";                    // red
}

// Custom tooltip
function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: GWHistoryEntry & { color: string } }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-border-theme bg-surface-raised px-3 py-2.5 text-xs shadow-2xl">
      <div className="font-bold text-white mb-1">GW{d.event}</div>
      <div className="text-emerald-400 font-black text-base">{d.points} pts</div>
      {d.chipUsed && (
        <div className="text-amber-400 text-[10px] font-bold mt-0.5">
          🃏 {CHIP_LABEL[d.chipUsed] ?? d.chipUsed} played
        </div>
      )}
      <div className="text-white/40 mt-1 space-y-0.5">
        <div>Rank: {d.rank.toLocaleString()}</div>
        {d.transfers > 0 && (
          <div>
            Transfers: {d.transfers}
            {d.transfersCost > 0 && ` (-${d.transfersCost})`}
          </div>
        )}
        <div>Bench pts: {d.pointsOnBench}</div>
      </div>
    </div>
  );
}

// Custom X-axis tick — show chip badge when present
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomXTick(props: any) {
  const { x, y, payload, history } = props as {
    x?: number;
    y?: number;
    payload?: { value: number };
    history: GWHistoryEntry[];
  };
  const gw = history.find((h) => h.event === payload?.value);
  return (
    <g transform={`translate(${x},${y})`}>
      {gw?.chipUsed ? (
        <text x={0} y={10} textAnchor="middle" fontSize={8} fill="#fbbf24" fontWeight="bold">
          {CHIP_LABEL[gw.chipUsed] ?? "🃏"}
        </text>
      ) : (
        <text x={0} y={10} textAnchor="middle" fontSize={8} fill="rgba(255,255,255,0.25)">
          {payload?.value}
        </text>
      )}
    </g>
  );
}

export function GameweekHistoryChart({ history, avgPoints }: Props) {
  const data = history.map((h) => ({ ...h, color: barColor(h.points) }));

  return (
    <div className="w-full h-40">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barCategoryGap="20%" margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="event"
            tick={(props) => <CustomXTick {...props} history={history} />}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 9, fill: "rgba(255,255,255,0.25)" }}
            axisLine={false}
            tickLine={false}
            tickCount={4}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <ReferenceLine
            y={avgPoints}
            stroke="rgba(167,139,250,0.4)"
            strokeDasharray="3 3"
            label={{ value: "avg", position: "insideTopRight", fontSize: 8, fill: "rgba(167,139,250,0.6)" }}
          />
          <Bar dataKey="points" radius={[3, 3, 0, 0]}>
            {data.map((entry) => (
              <Cell key={`cell-${entry.event}`} fill={entry.color} opacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
