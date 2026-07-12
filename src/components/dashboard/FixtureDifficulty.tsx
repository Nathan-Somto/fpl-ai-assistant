import { fetchBootstrap, fetchFixtures, fetchPicks } from "@/services/fpl/server-fetcher";

interface Props {
  fplId: number;
}

const DIFF_COLOR: Record<number, string> = {
  1: "var(--turf)",
  2: "var(--turf)",
  3: "rgba(255,255,255,0.3)",
  4: "var(--floodlight)",
  5: "var(--offside)",
};

/** Next 5 fixtures for each of the squad's teams, colour-coded by difficulty —
 *  replaces the old single-fixture ticker with a proper FDR-style read. */
export async function FixtureDifficulty({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const nextGw = currentGw + 1;

  const [fixtures, picks] = await Promise.all([fetchFixtures(), fetchPicks(fplId, currentGw)]);
  const teamMap = new Map(bootstrap.teams.map((t) => [t.id, t]));
  const squadTeamIds = Array.from(
    new Set(
      picks.picks
        .map((p) => bootstrap.elements.find((el) => el.id === p.element)?.team)
        .filter((id): id is number => id !== undefined)
    )
  );

  const rows = squadTeamIds
    .map((teamId) => {
      const team = teamMap.get(teamId);
      if (!team) return null;
      const upcoming = [nextGw, nextGw + 1, nextGw + 2, nextGw + 3, nextGw + 4].map((gw) => {
        const fix = fixtures.find((f) => f.event === gw && (f.team_h === teamId || f.team_a === teamId));
        if (!fix) return null;
        const isHome = fix.team_h === teamId;
        const oppId = isHome ? fix.team_a : fix.team_h;
        const opp = teamMap.get(oppId);
        return { opp: opp?.short_name ?? "?", isHome, diff: isHome ? fix.team_h_difficulty : fix.team_a_difficulty };
      });
      return { team, upcoming };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-wider text-white/35 mb-2">Fixture Difficulty</p>
      {rows.length === 0 ? (
        <p className="text-white/30 text-xs">No fixtures to show</p>
      ) : (
        <div className="space-y-2 overflow-x-auto pb-1">
          {rows.map((row) => (
            <div key={row.team.id} className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-white/60 font-semibold w-9 shrink-0">{row.team.short_name}</span>
              <div className="flex gap-1.5">
                {row.upcoming.map((f, i) =>
                  f ? (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-0.5 rounded px-1.5 py-1 min-w-11 shrink-0"
                      style={{
                        background: `color-mix(in srgb, ${DIFF_COLOR[f.diff]} 15%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${DIFF_COLOR[f.diff]} 35%, transparent)`,
                      }}
                    >
                      <span className="font-mono text-[9px] text-white/80">{f.opp}</span>
                      <span className="text-[8px] text-white/40">{f.isHome ? "H" : "A"}</span>
                    </div>
                  ) : (
                    <div key={i} className="rounded px-1.5 py-1 min-w-11 shrink-0 border border-border-theme/40 text-center">
                      <span className="text-[9px] text-white/20">—</span>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FixtureDifficultySkeleton() {
  return (
    <div>
      <div className="h-3 w-28 rounded bg-white/10 mb-2 animate-pulse" />
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 rounded-md border border-border-theme bg-surface-raised/60 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
