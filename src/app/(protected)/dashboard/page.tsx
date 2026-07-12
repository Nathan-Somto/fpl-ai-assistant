import { Suspense } from 'react';
import { DashboardClient } from './DashboardClient';
import { DecisionTiles, DecisionTilesSkeleton } from '@/components/dashboard/DecisionTiles';
import { InsightsColumn, InsightsColumnSkeleton } from '@/components/dashboard/InsightsColumn';
import { KeyMetrics, KeyMetricsSkeleton } from '@/components/dashboard/KeyMetrics';
import { ChipStrategy, ChipStrategySkeleton } from '@/components/dashboard/ChipStrategy';
import { GameweekProgression, GameweekProgressionSkeleton } from '@/components/dashboard/GameweekProgression';
import { FixtureDifficulty, FixtureDifficultySkeleton } from '@/components/dashboard/FixtureDifficulty';

interface Props {
  searchParams: Promise<{ fplId?: string }>;
}

export default async function DashboardPage({ searchParams }: Props) {
  const { fplId } = await searchParams;
  const numericFplId = fplId ? parseInt(fplId) : null;
  const validFplId = numericFplId !== null && !isNaN(numericFplId);

  const keyMetricsSlot = validFplId ? (
    <Suspense fallback={<KeyMetricsSkeleton />}>
      <KeyMetrics fplId={numericFplId!} />
    </Suspense>
  ) : null;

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

  const chipStrategySlot = validFplId ? (
    <Suspense fallback={<ChipStrategySkeleton />}>
      <ChipStrategy fplId={numericFplId!} />
    </Suspense>
  ) : null;

  const gameweekProgressionSlot = validFplId ? (
    <Suspense fallback={<GameweekProgressionSkeleton />}>
      <GameweekProgression fplId={numericFplId!} />
    </Suspense>
  ) : null;

  const fixtureDifficultySlot = validFplId ? (
    <Suspense fallback={<FixtureDifficultySkeleton />}>
      <FixtureDifficulty fplId={numericFplId!} />
    </Suspense>
  ) : null;

  return (
    <DashboardClient
      initialFplId={fplId}
      keyMetricsSlot={keyMetricsSlot}
      decisionTilesSlot={decisionTilesSlot}
      insightsSlot={insightsSlot}
      chipStrategySlot={chipStrategySlot}
      gameweekProgressionSlot={gameweekProgressionSlot}
      fixtureDifficultySlot={fixtureDifficultySlot}
    />
  );
}
