'use server';
/**
 * Server-side FPL data fetching helpers with Next.js cache tags.
 * Used exclusively from Server Components / Server Actions.
 */

import type {
  FPLBootstrap,
  Fixture,
  ManagerEntry,
  EntryPicks,
} from "@/services/fpl/types";

export interface EntryHistoryGW {
  event: number;
  points: number;
  total_points: number;
  rank: number;
  rank_sort: number;
  overall_rank: number;
  bank: number;
  value: number;
  event_transfers: number;
  event_transfers_cost: number;
  points_on_bench: number;
}

export interface EntryHistoryResponse {
  current: EntryHistoryGW[];
  past: Array<{ season_name: string; total_points: number; rank: number }>;
  chips: Array<{ name: string; time: string; event: number }>;
}

const FPL_BASE = "https://fantasy.premierleague.com/api";

async function fplFetch<T>(endpoint: string, tags: string[]): Promise<T> {
  const res = await fetch(`${FPL_BASE}/${endpoint}`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; FPL-AI-Assistant/1.0)",
      Accept: "application/json",
    },
    next: { tags, revalidate: false },
  });
  if (!res.ok) throw new Error(`FPL ${endpoint}: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function fetchBootstrap() {
  return fplFetch<FPLBootstrap>("bootstrap-static/", ["fpl-bootstrap"]);
}

export async function fetchFixtures() {
  return fplFetch<Fixture[]>("fixtures/", ["fpl-fixtures"]);
}

export async function fetchGameweekFixtures(gw: number) {
  return fplFetch<Fixture[]>(`fixtures/?event=${gw}`, [
    "fpl-fixtures",
    `fpl-fixtures-${gw}`,
  ]);
}

export async function fetchEntry(fplId: number) {
  return fplFetch<ManagerEntry>(`entry/${fplId}/`, [`fpl-entry-${fplId}`]);
}

export async function fetchPicks(fplId: number, gw: number) {
  return fplFetch<EntryPicks>(`entry/${fplId}/event/${gw}/picks/`, [
    `fpl-entry-${fplId}`,
    `fpl-picks-${fplId}-${gw}`,
  ]);
}

export async function fetchEntryHistory(fplId: number) {
  return fplFetch<EntryHistoryResponse>(`entry/${fplId}/history/`, [
    `fpl-entry-${fplId}`,
    `fpl-history-${fplId}`,
  ]);
}

export async function fetchLeagueStandings(leagueId: number) {
  return fplFetch<{
    league: { name: string; id: number };
    standings: {
      results: Array<{
        id: number;
        entry: number;
        entry_name: string;
        player_name: string;
        rank: number;
        last_rank: number;
        total: number;
        event_total: number;
      }>;
    };
  }>(`leagues-classic/${leagueId}/standings/`, [`fpl-league-${leagueId}`]);
}
