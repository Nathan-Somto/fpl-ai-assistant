"use server";

import { revalidateTag } from "next/cache";

export async function refreshBootstrap() {
  revalidateTag("fpl-bootstrap", 'max');
}

export async function refreshFixtures() {
  revalidateTag("fpl-fixtures", 'max');
}

export async function refreshEntry(fplId: string) {
  revalidateTag(`fpl-entry-${fplId}`, 'max');
}

export async function refreshLeague(leagueId: string) {
  revalidateTag(`fpl-league-${leagueId}`, 'max');
}
