import type { Player, Team, ProcessedPlayer } from "@/services/fpl/types";

const POSITION_NAME: Record<number, string> = {
  1: "Goalkeeper",
  2: "Defender",
  3: "Midfielder",
  4: "Forward",
};

/** Shared enrichment — every recommendation widget builds its player rows through this,
 *  so they can all open the same PlayerDetailDialog. */
export function toProcessedPlayer(p: Player, team: Team | undefined): ProcessedPlayer {
  return {
    ...p,
    team_name: team?.name ?? "",
    team_short_name: team?.short_name ?? "",
    position_name: POSITION_NAME[p.element_type] ?? "",
    price_formatted: `£${(p.now_cost / 10).toFixed(1)}m`,
  };
}
