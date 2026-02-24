import { fetchEntry } from "@/services/fpl/server-fetcher";
import { WidgetsDashboard } from "@/components/widgets/WidgetsDashboard";

interface Props { fplId: number }

export async function WidgetSection({ fplId }: Props) {
  const entry = await fetchEntry(fplId);
  return <WidgetsDashboard fplId={fplId} entry={entry} />;
}
