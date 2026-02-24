import type { ProcessedTeamData, ProcessedPlayer } from "@/services/fpl/types";
import { PlayerCard } from "./PlayerCard";

interface PitchViewProps {
  teamData: ProcessedTeamData;
}

function parseFormation(formation: string): number[] {
  return formation.split("-").map(Number);
}

function PitchRow({ players, captain, viceCaptain }: {
  players: ProcessedPlayer[];
  captain: ProcessedPlayer;
  viceCaptain: ProcessedPlayer;
}) {
  return (
    <div className="flex items-end justify-center gap-2 flex-wrap">
      {players.map((p) => (
        <PlayerCard
          key={p.id}
          player={p}
          isCaptain={p.id === captain.id}
          isViceCaptain={p.id === viceCaptain.id}
        />
      ))}
    </div>
  );
}

export function PitchView({ teamData }: PitchViewProps) {
  const { players, captain, viceCaptain, formation } = teamData;
  const startingXI = players.filter((_, i) => i < 11);
  const [defCount, midCount, fwdCount] = parseFormation(formation);

  const gk   = startingXI.filter((p) => p.element_type === 1);
  const defs  = startingXI.filter((p) => p.element_type === 2).slice(0, defCount);
  const mids  = startingXI.filter((p) => p.element_type === 3).slice(0, midCount);
  const fwds  = startingXI.filter((p) => p.element_type === 4).slice(0, fwdCount);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-white/10 shadow-2xl"
         style={{ background: "linear-gradient(180deg, #1a3a1a 0%, #0f2610 50%, #1a3a1a 100%)" }}>

      {/* Pitch markings */}
      <PitchMarkings />

      <div className="relative z-10 flex flex-col gap-4 py-6 px-4">
        <PitchRow players={gk}   captain={captain} viceCaptain={viceCaptain} />
        <PitchRow players={defs}  captain={captain} viceCaptain={viceCaptain} />
        <PitchRow players={mids}  captain={captain} viceCaptain={viceCaptain} />
        <PitchRow players={fwds}  captain={captain} viceCaptain={viceCaptain} />
      </div>
    </div>
  );
}

function PitchMarkings() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
      viewBox="0 0 400 560"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Grass stripes */}
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x="0" y={i * 80} width="400" height="40"
              fill="rgba(255,255,255,0.03)" />
      ))}
      {/* Outer border */}
      <rect x="20" y="20" width="360" height="520" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      {/* Centre line */}
      <line x1="20" y1="280" x2="380" y2="280" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      {/* Centre circle */}
      <circle cx="200" cy="280" r="50" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      <circle cx="200" cy="280" r="3" fill="rgba(255,255,255,0.5)" />
      {/* Top penalty box */}
      <rect x="100" y="20" width="200" height="80" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      <rect x="145" y="20" width="110" height="40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <path d="M160,100 A40,40 0 0,0 240,100" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      {/* Bottom penalty box */}
      <rect x="100" y="460" width="200" height="80" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      <rect x="145" y="500" width="110" height="40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <path d="M160,460 A40,40 0 0,0 240,460" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      {/* Corner arcs — proper quarter-circles */}
      <path d="M20,35 A15,15 0 0,1 35,20"   fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <path d="M365,20 A15,15 0 0,1 380,35" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <path d="M20,525 A15,15 0 0,0 35,540" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <path d="M365,540 A15,15 0 0,0 380,525" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  );
}
