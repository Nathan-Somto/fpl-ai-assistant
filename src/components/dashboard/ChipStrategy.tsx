import { fetchBootstrap, fetchFixtures, fetchPicks, fetchEntry } from "@/services/fpl/server-fetcher";
import type { Fixture } from "@/services/fpl/types";

interface Props {
  fplId: number;
}

type Tone = "turf" | "floodlight" | "offside" | "neutral";

interface ChipState {
  label: string;
  tone: Tone;
  reasons: string[];
}

const CHIP_LIMITS: Record<string, number> = { wildcard: 2, bboost: 1, "3xc": 1, freehit: 1 };

const CHIP_META: Record<string, { short: string; label: string }> = {
  wildcard: { short: "WC", label: "Wildcard" },
  freehit: { short: "FH", label: "Free Hit" },
  bboost: { short: "BB", label: "Bench Boost" },
  "3xc": { short: "3XC", label: "Triple Captain" },
};

/** Which chip key (if any) a given state is "about" — used to highlight the relevant
 *  pill in the availability strip. The wildcard-timing state keeps the doc's own
 *  "No chip recommended" headline with the Wildcard mention only in the reasoning,
 *  so that case is detected from the reasons text rather than the label. */
function chipKeyForState(state: ChipState): string | null {
  if (state.label.startsWith("Free Hit")) return "freehit";
  if (state.label.startsWith("Triple Captain")) return "3xc";
  if (state.label.startsWith("Bench Boost")) return "bboost";
  if (state.reasons.some((r) => r.includes("Wildcard"))) return "wildcard";
  return null;
}

function hasFixture(teamId: number, fixtures: Fixture[], gw: number): boolean {
  return fixtures.some((f) => f.event === gw && (f.team_h === teamId || f.team_a === teamId));
}

function squadAvgDifficultyAtGw(teamIds: number[], fixtures: Fixture[], gw: number): number | null {
  const diffs = teamIds
    .map((teamId) => fixtures.find((f) => f.event === gw && (f.team_h === teamId || f.team_a === teamId)))
    .filter((f): f is Fixture => !!f)
    .map((f, i) => {
      const teamId = teamIds[i];
      return f.team_h === teamId ? f.team_h_difficulty : f.team_a_difficulty;
    });
  if (diffs.length === 0) return null;
  return diffs.reduce((s, d) => s + d, 0) / diffs.length;
}

/** Chip Strategy — one dynamic state at a time, always with real reasoning. Chip content
 *  lives here only, not duplicated in the "This Week" feed. */
export async function ChipStrategy({ fplId }: Props) {
  const bootstrap = await fetchBootstrap();
  const currentGw = bootstrap.events.find((e) => e.is_current)?.id ?? bootstrap.events.find((e) => e.is_next)?.id ?? 1;
  const nextGw = currentGw + 1;

  const [fixtures, picks, entry] = await Promise.all([fetchFixtures(), fetchPicks(fplId, currentGw), fetchEntry(fplId)]);

  const squadIds = new Set(picks.picks.map((p) => p.element));
  const starterIds = new Set(picks.picks.slice(0, 11).map((p) => p.element));
  const benchIds = picks.picks.slice(11, 15).map((p) => p.element);
  const squadPlayers = bootstrap.elements.filter((p) => squadIds.has(p.id));
  const userTeamIds = Array.from(new Set(squadPlayers.map((p) => p.team)));

  const usedChips = entry.chips ?? [];
  const remaining = (key: string) => CHIP_LIMITS[key] - usedChips.filter((c) => c.name === key).length;
  const available = (Object.keys(CHIP_LIMITS) as Array<keyof typeof CHIP_LIMITS>).filter((k) => remaining(k) > 0);

  let state: ChipState;

  if (available.length === 0) {
    state = { label: "Already used", tone: "neutral", reasons: ["All chips have been used this season"] };
  } else {
    const blankCount = squadPlayers.filter((p) => !hasFixture(p.team, fixtures, nextGw)).length;

    const captainCandidates = squadPlayers
      .filter((p) => starterIds.has(p.id) && p.element_type !== 1)
      .map((p) => ({
        player: p,
        ep: parseFloat(p.ep_next ?? "0"),
        fixtureCount: fixtures.filter((f) => f.event === nextGw && (f.team_h === p.team || f.team_a === p.team)).length,
      }))
      .sort((a, b) => b.ep - a.ep);
    const topCaptain = captainCandidates[0];

    const benchPlayers = bootstrap.elements.filter((p) => benchIds.includes(p.id));
    const benchEpSum = benchPlayers.reduce((sum, p) => sum + parseFloat(p.ep_next ?? "0"), 0);
    const benchAllHaveFixture = benchPlayers.length > 0 && benchPlayers.every((p) => hasFixture(p.team, fixtures, nextGw));

    if (available.includes("freehit") && blankCount >= 3) {
      state = {
        label: "Free Hit recommended",
        tone: "turf",
        reasons: [
          `${blankCount} of your 15 players have a blank fixture this gameweek`,
          "Free Hit lets you field a full-strength XI just for this week",
        ],
      };
    } else if (available.includes("3xc") && topCaptain && (topCaptain.fixtureCount >= 2 || topCaptain.ep >= 8)) {
      state = {
        label: "Triple Captain opportunity",
        tone: "floodlight",
        reasons: [
          topCaptain.fixtureCount >= 2
            ? `${topCaptain.player.web_name} has a double gameweek`
            : `${topCaptain.player.web_name} is projected ${topCaptain.ep.toFixed(1)} points`,
          "Strong single-gameweek ceiling for your captain pick",
        ],
      };
    } else if (available.includes("bboost") && benchAllHaveFixture && benchEpSum >= 12) {
      state = {
        label: "Bench Boost opportunity",
        tone: "turf",
        reasons: [`Your bench is projected ${benchEpSum.toFixed(1)} combined points`, "All 4 bench players have a fixture this gameweek"],
      };
    } else if (available.includes("wildcard")) {
      const currentAvg = squadAvgDifficultyAtGw(userTeamIds, fixtures, nextGw) ?? 3;
      let bestGw: number | null = null;
      let bestAvg = currentAvg;
      for (let gw = nextGw + 2; gw < nextGw + 10; gw++) {
        const avg = squadAvgDifficultyAtGw(userTeamIds, fixtures, gw);
        if (avg !== null && avg < bestAvg - 0.5) {
          bestAvg = avg;
          bestGw = gw;
        }
      }
      if (bestGw !== null) {
        state = {
          label: "No chip recommended",
          tone: "neutral",
          reasons: [`Your Wildcard may be more valuable around GW${bestGw} due to improving fixtures`, `Squad fixture difficulty drops to ${bestAvg.toFixed(1)} then`],
        };
      } else {
        state = { label: "No chip recommended", tone: "neutral", reasons: ["No standout chip opportunity this week"] };
      }
    } else {
      state = { label: "No chip recommended", tone: "neutral", reasons: ["No standout chip opportunity this week"] };
    }
  }

  const highlightKey = chipKeyForState(state);

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-wider text-white/35 mb-2">Chip Strategy</p>

      {/* Planning-oriented, not another recommendation card: a plain typography stat row
          (deliberately not boxed pills — those read as clickable tabs) plus a single
          caption line — not a bulleted reasoning list like "This Week". */}
      <div className="rounded-md border border-border-theme bg-surface-raised/40 px-3.5 py-3">
        <div className="flex items-center gap-5 flex-wrap">
          {(Object.keys(CHIP_META) as Array<keyof typeof CHIP_META>).map((key) => {
            const rem = remaining(key);
            const used = rem <= 0;
            const isHighlighted = key === highlightKey;
            return (
              <div key={key} className="flex items-baseline gap-1.5">
                <span
                  className={`font-display text-sm font-bold ${
                    isHighlighted ? "text-floodlight" : used ? "text-white/25" : "text-white/80"
                  }`}
                >
                  {used ? "—" : rem}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-white/35">{CHIP_META[key].short}</span>
                {isHighlighted && <span className="h-1 w-1 rounded-full bg-floodlight" />}
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 mt-3 pt-2.5 border-t border-border-theme">
          <span className="mt-1.5 h-1 w-1 rounded-full bg-white/30 shrink-0" />
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold">{state.label}</p>
            <p className="text-white/45 text-[11px] leading-snug mt-0.5">{state.reasons.join(" · ")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChipStrategySkeleton() {
  return (
    <div>
      <div className="h-3 w-24 rounded bg-white/10 mb-2 animate-pulse" />
      <div className="h-16 rounded-md border border-border-theme bg-surface-raised/60 animate-pulse" />
    </div>
  );
}
