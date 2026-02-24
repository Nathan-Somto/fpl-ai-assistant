import type { ProcessedTeamData } from "@/services/fpl/types";
import { PlayerCard } from "./PlayerCard";

interface BenchRowProps {
  teamData: ProcessedTeamData;
}

export function BenchRow({ teamData }: BenchRowProps) {
  const bench = teamData.players.slice(11, 15);

  return (
    <div className="rounded-xl border border-white/10 bg-black/40 backdrop-blur-sm px-4 py-3">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold">Bench</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>
      <div className="flex justify-center gap-4">
        {bench.map((p, i) => (
          <div key={p.id} className="flex flex-col items-center gap-1">
            <span className="text-white/30 text-[9px] font-semibold">{i + 1}</span>
            <PlayerCard player={p} isBench />
          </div>
        ))}
      </div>
    </div>
  );
}
