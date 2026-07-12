import { BestCaptaincyOptions, BestCaptaincyOptionsSkeleton } from "@/components/dashboard/BestCaptaincyOptions";
import { BestPlayersToBuy, BestPlayersToBuySkeleton } from "@/components/dashboard/BestPlayersToBuy";
import { DifferentialFinder, DifferentialFinderSkeleton } from "@/components/dashboard/DifferentialFinder";
import { DecisionHelpersGrid, type HelperWidget } from "@/components/dashboard/DecisionHelpersGrid";

interface Props {
  fplId: number;
}

/** "Decision Helpers" — three compact sections that support, not replace, the recommendation feed.
 *  Drag to reorder, click a pill to hide/show — see DecisionHelpersGrid for the persistence layer. */
export async function InsightsColumn({ fplId }: Props) {
  const widgets: HelperWidget[] = [
    { id: "captaincy", label: "Captaincy", node: <BestCaptaincyOptions fplId={fplId} /> },
    { id: "buy", label: "Best to Buy", node: <BestPlayersToBuy /> },
    { id: "differential", label: "Differentials", node: <DifferentialFinder /> },
  ];

  return <DecisionHelpersGrid widgets={widgets} />;
}

export function InsightsColumnSkeleton() {
  return (
    <div className="space-y-3">
      <BestCaptaincyOptionsSkeleton />
      <BestPlayersToBuySkeleton />
      <DifferentialFinderSkeleton />
    </div>
  );
}
