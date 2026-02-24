// Difficulty dot colors
export const DIFF_COLORS: Record<number, string> = {
  1: "bg-emerald-500",
  2: "bg-green-400",
  3: "bg-yellow-400",
  4: "bg-orange-500",
  5: "bg-red-500",
};

export const DIFF_TEXT: Record<number, string> = {
  1: "text-emerald-400",
  2: "text-green-400",
  3: "text-yellow-400",
  4: "text-orange-400",
  5: "text-red-400",
};

export const DIFF_BG: Record<number, string> = {
  1: "bg-emerald-500/15 border-emerald-500/30",
  2: "bg-green-500/15 border-green-500/30",
  3: "bg-yellow-500/15 border-yellow-500/30",
  4: "bg-orange-500/15 border-orange-500/30",
  5: "bg-red-500/15 border-red-500/30",
};

export function DifficultyDots({ difficulty }: { difficulty: number; count?: number }) {
  return (
    <span className="inline-flex gap-0.5 items-center">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`inline-block w-1.5 h-1.5 rounded-full ${
            i < difficulty ? DIFF_COLORS[difficulty] ?? "bg-gray-500" : "bg-white/10"
          }`}
        />
      ))}
    </span>
  );
}

export function DifficultyBadge({ difficulty, label }: { difficulty: number; label?: string }) {
  const color = DIFF_BG[difficulty] ?? "bg-gray-500/15 border-gray-500/30";
  const text = DIFF_TEXT[difficulty] ?? "text-gray-400";
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 border text-[10px] font-semibold ${color} ${text}`}>
      {label && <span>{label}</span>}
      <DifficultyDots difficulty={difficulty} />
    </span>
  );
}
