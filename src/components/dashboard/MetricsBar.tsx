import type { ProcessedTeamData } from "@/services/fpl/types";


interface MetricsBarProps {
  teamData: ProcessedTeamData;
}

interface MetricTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}


export function MetricsBar({ teamData }: MetricsBarProps) {
  const freeTransfers = Math.max(0, 2 - teamData.transfers);

  return (
    <div className="flex divide-x divide-border-theme rounded-lg border border-border-theme">
    </div>
  );
}
