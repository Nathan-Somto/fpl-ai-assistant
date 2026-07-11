import { Suspense } from 'react';
import { DashboardClient } from './DashboardClient';
import { DecisionTiles, DecisionTilesSkeleton } from '@/components/dashboard/DecisionTiles';
import { InsightsColumn, InsightsColumnSkeleton } from '@/components/dashboard/InsightsColumn';

interface Props {
  searchParams: Promise<{ fplId?: string }>;
}

export default async function DashboardPage({ searchParams }: Props) {
  const { fplId } = await searchParams;
  const numericFplId = fplId ? parseInt(fplId) : null;
  const validFplId = numericFplId !== null && !isNaN(numericFplId);

  const decisionTilesSlot = validFplId ? (
    <Suspense fallback={<DecisionTilesSkeleton />}>
      <DecisionTiles fplId={numericFplId!} />
    </Suspense>
  ) : null;

  const insightsSlot = validFplId ? (
    <Suspense fallback={<InsightsColumnSkeleton />}>
      <InsightsColumn fplId={numericFplId!} />
    </Suspense>
  ) : null;

  return (
    <DashboardClient
      initialFplId={fplId}
      decisionTilesSlot={decisionTilesSlot}
      insightsSlot={insightsSlot}
    />
  );
}
