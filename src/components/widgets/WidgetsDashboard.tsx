import { fetchBootstrap } from "@/services/fpl/server-fetcher";
import { FixtureDifficultyWidget } from "@/components/widgets/FixtureDifficultyWidget";
import { FormWidget } from "@/components/widgets/FormWidget";
import { CaptaincyWidget } from "@/components/widgets/CaptaincyWidget";
import { TransferTrendsWidget } from "@/components/widgets/TransferTrendsWidget";
import { TeamValueWidget } from "@/components/widgets/TeamValueWidget";
import { DifferentialFinderWidget } from "@/components/widgets/DifferentialFinderWidget";
import { PointsProjectionWidget } from "@/components/widgets/PointsProjectionWidget";
import { ChipAdvisorWidget } from "@/components/widgets/ChipAdvisorWidget";
import { PriceChangeWidget } from "@/components/widgets/PriceChangeWidget";
import { BestPlayersToBuyWidget } from "@/components/widgets/BestPlayersToBuyWidget";
import { GameweekHistoryWidget } from "@/components/widgets/GameweekHistoryWidget";
import { SortableWidgetGrid, type WidgetConfig } from "@/components/widgets/SortableWidgetGrid";
import type { ManagerEntry } from "@/services/fpl/types";
import { MiniLeagueWidget } from "./MiniLeagueWidget";

interface Props {
  fplId: number;
  entry: ManagerEntry;
}


export async function WidgetsDashboard({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id
    ?? bootstrap.events.find((e) => e.is_next)?.id
    ?? 1;

  const widgets: WidgetConfig[] = [
    { id: "fixture-difficulty", label: "Fixture Diff",  enabled: true, size: "medium", node: <FixtureDifficultyWidget fplId={fplId} currentGw={currentGw} /> },
    { id: "form",               label: "Form Check",    enabled: true, size: "small",  node: <FormWidget fplId={fplId} currentGw={currentGw} /> },
    { id: "captaincy",          label: "Captain Picks", enabled: true, size: "small",  node: <CaptaincyWidget fplId={fplId} currentGw={currentGw} /> },
    { id: "transfer-trends",    label: "Transfers",     enabled: true, size: "small",  node: <TransferTrendsWidget /> },
    { id: "team-value",         label: "Team Value",    enabled: true, size: "small",  node: <TeamValueWidget fplId={fplId} currentGw={currentGw} /> },
    { id: "differential",       label: "Differentials", enabled: true, size: "medium", node: <DifferentialFinderWidget /> },
    { id: "points-projection",  label: "Projection",    enabled: true, size: "small",  node: <PointsProjectionWidget fplId={fplId} currentGw={currentGw} /> },
    { id: "chip-advisor",       label: "Chip Strategy", enabled: true, size: "small",  node: <ChipAdvisorWidget fplId={fplId} /> },
    { id: "price-change",       label: "Price Changes", enabled: true,  size: "medium", node: <PriceChangeWidget /> },
    { id: "best-to-buy",         label: "Best to Buy",   enabled: true,  size: "medium", node: <BestPlayersToBuyWidget /> },
    { id: "gw-history",          label: "GW History",    enabled: true,  size: "large", node: <GameweekHistoryWidget fplId={fplId} /> },
    { id: "mini-league",         label: "Mini-League",   enabled: false, size: "large",  node: <MiniLeagueWidget fplId={fplId} leagueId={1234} /> },
  ];

  return (
    <div className="space-y-3 mt-12">
      <SortableWidgetGrid initialWidgets={widgets} />
    </div>
  );
}
