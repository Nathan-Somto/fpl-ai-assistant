import { Suspense } from 'react';
import { DashboardClient } from './DashboardClient';
import { WidgetSection } from '@/components/widgets/WidgetSection';
import {
  FixtureDifficultySkeleton,
  FormSkeleton,
  CaptaincySkeleton,
  TransferTrendsSkeleton,
  TeamValueSkeleton,
  DifferentialSkeleton,
  PointsProjectionSkeleton,
  ChipAdvisorSkeleton,
  PriceChangeSkeleton,
} from '@/components/widgets';

interface Props {
  searchParams: Promise<{ fplId?: string }>;
}

export default async function DashboardPage({ searchParams }: Props) {
  const { fplId } = await searchParams;
  const numericFplId = fplId ? parseInt(fplId) : null;

  const widgetsSlot =
    numericFplId !== null && !isNaN(numericFplId) ? (
      <Suspense
        fallback={
          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4'>
            <FixtureDifficultySkeleton />
            <FormSkeleton />
            <CaptaincySkeleton />
            <TransferTrendsSkeleton />
            <TeamValueSkeleton />
            <DifferentialSkeleton />
            <PointsProjectionSkeleton />
            <ChipAdvisorSkeleton />
            <PriceChangeSkeleton />
          </div>
        }
      >
        <WidgetSection fplId={numericFplId} />
      </Suspense>
    ) : null;

  return (
    <DashboardClient initialFplId={fplId} widgetsSlot={widgetsSlot} />
  );
}
