# Redesign Strategy

Status: proposal, not yet implemented. Review and adjust before we touch any component.

## 1. Thesis

The product's edge is **football intelligence, not artificial intelligence**. Every existing "AI product" visual cliché — gradient hero, floating chat bubble, purple glow, sidebar admin shell — signals "wrapper around a chatbot." We're building the opposite: something that reads like a manager's matchday dossier that happens to have a very well-informed analyst attached to it.

Reference points and what we take from each:
- **Sofascore / FotMob** — data density without clutter, live-state indicators (pulsing dots, "LIVE" badges), the pitch diagram as a first-class UI element rather than decoration, tabular/mono numerals for stats.
- **Linear** — restraint, hairline borders instead of heavy card shadows, fast perceived performance, keyboard-first affordances, one confident accent color used sparingly.
- **Perplexity** — how to present AI reasoning as annotated, sourced answers (stat citations) instead of a chat thread as the default surface.

We deliberately move away from the current default purple AI-glow theme (`--accent-primary: #7c3aed`) as the *default* — theming stays possible, but the shipped default should feel like broadcast graphics, not a SaaS AI tool.

## 2. Token system

### Color — named after the pitch, not "primary/secondary"

| Token | Hex | Role |
|---|---|---|
| `--dugout` | `#0B0E11` | Dark-mode background (near-black, faint blue-green cast — floodlit night pitch, not pure black) |
| `--chalk` | `#F6F7F2` | Light-mode background (warm off-white, pitch line-marking white, not clinical `#FFFFFF`) |
| `--turf` | `#1E6F4C` | Primary accent — deep grass green. Used for primary actions, positive deltas, "on form" states |
| `--floodlight` | `#E7A33E` | Secondary accent — warm amber. Reserved for attention: captain pick, live deadline countdown, price-change alerts |
| `--offside` | `#C4432E` | Semantic alert — injuries, suspensions, red flags. Not a brand color, used sparingly and only for real alerts |
| `--surface` (dark `#14181C` / light `#FFFFFF`) | — | Card/panel surface, one step off background |
| `--line` (dark `rgba(255,255,255,.08)` / light `rgba(11,14,17,.08)`) | — | Hairline dividers — used instead of box-shadow as the primary structuring device |

Rule: **one accent (`turf`) carries the brand, one (`floodlight`) carries urgency/attention, one (`offside`) carries warnings.** No gradients as a background treatment anywhere. Gradients, if used at all, are confined to the pitch hero graphic itself (turf-green vertical vignette, like broadcast pitch lighting) — never behind text or cards.

### Type — three roles, none of them Inter/Space Grotesk defaults

- **Display** — `Archivo` (Expanded/Black weights for big numbers and headlines: points totals, gameweek scores, section headers). Chosen because its condensed/expanded axis reads like scoreboard and kit-numbering type without going full sports-cliché (no italic slab, no chunky "ESPN" look).
- **Body** — `IBM Plex Sans`. Technical, legible at small sizes, slightly more considered than Inter, pairs cleanly with Plex Mono for a coherent "data terminal for football" feel.
- **Data/mono** — `IBM Plex Mono`, tabular figures, used for every number that benefits from column alignment: prices (£8.4m), percentages (63% TSB), fixture difficulty ratings, points. This is the detail that makes stat tables feel engineered rather than templated.

Type scale is intentionally tight at the body level (14/16px base, dense tables) and dramatic at the display level (48–96px for hero score/points numbers) — contrast between "quiet data" and "loud headline number" is the personality.

### Layout & shape

- Base unit 4px. Radius is small and consistent (`6px` cards, `4px` inputs/badges) — not the soft `16px+` bubble look of generic AI apps.
- Hairline borders (`--line`) are the primary separator between sections, not shadows. Shadows reserved for actual elevation (modals, the floating chat launcher, drag state in the widget grid).
- Widget grid keeps its current dnd-kit sortable mechanic, but cards move from "equal-weight boxes in a grid" toward a **dossier layout**: a hero row (team/pitch), then sections with small-caps eyebrow labels + hairline rule (like a broadcast lower-third), not a uniform card wall.

### Motion

Restraint over spectacle — a small, consistent vocabulary reused everywhere rather than scattered effects:
- **Load-in**: chalk-line draw (a thin line traces in, ~200ms, used once per view transition, not per element).
- **Live pulse**: a single soft-pulsing dot (`--floodlight`) for anything live/urgent — GW deadline, price-change, injury alert. One motif, reused, so it always means "this is time-sensitive."
- **Hover/press**: 100–150ms ease, subtle translateY(-1px) + border brightening on cards; no scale-bounce, no glow.
- Respect `prefers-reduced-motion` — chalk-line and pulse both degrade to instant/static.

## 3. Signature element

**The pitch is the interface, not a widget.** Right now `PitchView` is one card among many. In the redesign it becomes the dashboard's literal hero — full-width, rendered with a subtle turf-texture and chalk-line markings, players fade up in formation order on load (staggered ~30ms/player, respects reduced-motion). Captain/vice-captain get the `floodlight` treatment (a thin amber ring, not a badge sticker). This is the one place we spend real visual budget; everything else stays quiet and hairline-bordered around it.

Secondary signature: the **live pulse dot** as a single recurring motif tying together every time-sensitive surface (deadline countdown in the header, price-change alerts, injury flags, "GW live" state) — so urgency always looks the same regardless of which widget it's in.

## 4. The assistant: dossier, not chatbot

Biggest departure from the current build. `FloatingChatButton` + `ChatSheet` currently read as a bolted-on chat widget (the ChatGPT-clone look the brief explicitly rejects). Proposal:

- Keep a floating launcher (small, bottom-right, understated — a analyst/notes icon, not a sparkle/bot icon), but the panel it opens is framed as **match notes**, not a chat thread.
- Default view for a query response is an **annotated answer**: a short verdict line in Archivo, followed by the reasoning as short stat-cited bullets (each stat is a small mono chip — e.g. `xGI 0.61` — that on hover/tap shows its source/definition), not a wall of prose in a bubble.
- Full conversational history still exists (scrollable underneath, needed for multi-turn planning and memory), but it's styled as a transcript with hairline separators and role labels (`YOU` / `ANALYSIS`) in small-caps mono, not colored bubbles.
- Sample questions become "starting points" framed as things a manager actually asks a real analyst before a deadline ("Who should I captain this week?", "Is my bench weak?") rather than generic chatbot suggestion chips.

## 5. Onboarding flow (detailed spec)

Nine steps, one question per screen, linear progression. Progress reads as a mono step counter (`02 / 09`, top-right — consistent with the data/mono treatment used for stats elsewhere) rather than a dot tracker. Each step transitions with the shared chalk-line motion (§2 Motion) — one line-draw per step change, not per field.

**Step 1 — Welcome**
Purpose: state what the app does, no chrome yet.
> **Your Personal FPL Analyst**
> "Get personalized transfer advice, captain recommendations, chip strategies, and weekly insights based on your own team."
CTA: **Get Started**. Archivo display type at hero scale; this is the one onboarding screen that gets the full signature treatment (pitch texture background), everything after it is quieter/utility-styled.

**Step 2 — Connect your FPL team (required)**
The most important step in the flow — treat it as such visually (larger cards than subsequent steps, primary `turf` CTA vs a quiet outline for the fallback).
Question: *"How would you like to get started?"*
Options: **Connect my FPL Team ID** · **I'll do it later (limited experience)**.
Choosing "Connect" continues into the existing FPL ID entry + team confirmation card (already built — `fplApiClient.getProcessedTeamData` validation flow); choosing "later" skips straight to step 9 with `fplId` unset and a visibly reduced dashboard state to design for later.

**Step 3 — Experience level**
Question: *"How experienced are you at Fantasy Premier League?"*
Options: **First Season** · **Casual Manager** · **Competitive Manager** · **Elite Manager**.
Why it matters: this is the one answer that changes the *assistant's writing register*, not just its priorities — beginner explanations stay in plain language ("Captain Salah because he has an easier fixture"), experienced ones lead with the stat ("Captain Salah — projected 8.1 pts vs Palmer's 5.6"). Worth a one-line example under the options so the choice feels concrete rather than abstract, e.g. a small mono-chip preview of each register.

**Step 4 — Season goal**
Question: *"What's your goal this season?"*
Options: **Improve my overall rank** · **Win my mini league** · **Learn FPL strategy** · **Finish in the Top 100k** · **Just have fun**.
Maps to the existing `seasonGoal` field on `convex/schema.ts`'s `users` table — no schema change needed here.

**Step 5 — Assistant focus (multi-select)**
Question: *"What would you like the AI to focus on?"*
Options (multi-select, chip-style toggles not radio cards): **Transfers** · **Captain Picks** · **Chip Strategy** · **Team Analysis** · **Fixture Planning** · **Differentials** · **Budget Management** · **Weekly Summaries**.
This directly personalizes which dashboard widgets get priority placement in the sortable grid's default order — feeds `SortableWidgetGrid`'s initial layout, not just the assistant.

**Step 6 — Risk profile**
Question: *"What's your management style?"*
Options: **Conservative** · **Balanced** · **Aggressive**.
Show one paired example per option so the abstraction lands — Conservative: *"Roll the transfer."* / Aggressive: *"Take a -4 to target the fixture swing."* This is exactly the kind of stat-cited, plain-spoken framing the assistant itself uses (§4) — the onboarding copy should sound like the assistant, not like a settings form.

**Step 7 — Notification preferences (multi-select)**
Question: *"When should we notify you?"*
Options: **Before deadlines** · **Injury news** · **Price changes** · **Weekly summary** · **Captain reminders**.
Note: no notification delivery mechanism (push/email) exists in the codebase yet — this step captures *preference* now; wiring actual delivery is a separate, later piece of work, not part of the visual redesign.

**Step 8 — Favorite club (optional)**
Question: *"Do you support a Premier League club?"*
Purely a personality/flavor input — lets the assistant open with small club-specific color ("Good news for Arsenal assets this week"). Skippable, styled visibly lighter-weight than the required steps (no card grid — a simple searchable club picker with crests) so it doesn't compete with step 2 for perceived importance.

**Step 9 — Finish**
"Building your personal FPL analyst…" with the chalk-line/pulse motion running while the Convex `updateUserFplId`-equivalent mutation persists all onboarding answers, then hands off into `/dashboard`.

**Schema note**: only `fplId`, `onboardingComplete`, and `seasonGoal` already exist on `convex/schema.ts`'s `users` table. Steps 3, 5, 6, 7, and 8 need new fields before they can persist anything — `experienceLevel`, `focusAreas` (array), `riskProfile`, `notificationPrefs` (array), `favoriteClub` (optional). Flagging now so the schema migration is planned alongside the onboarding screen build, not discovered mid-implementation.

## 6. Screen-by-screen plan

Build order (one screen at a time, each reviewed before moving on):

1. **Design tokens + primitives** — update `globals.css` token layer, `ThemeProvider` defaults, and the shared `ui/` primitives (`button`, `card`, `input`, `badge` if added) to the new system. Nothing user-facing changes shape yet, just the palette/type/radius/motion foundation everything else builds on. *(Done.)*
2. **Auth screens** (`(auth)` layout, sign-in, sign-up) — smallest surface area, good place to prove out the type system and the chalk-line motion before committing it everywhere. **Correction from the original draft**: this project does *not* use Clerk's prebuilt `<SignIn>`/`<SignUp>` components — `SignInForm`/`SignUpForm` already call `useSignIn`/`useSignUp` directly with fully custom markup. So this step is a restyle of existing custom components (new tokens, radius, type, motion), not a migration off Clerk's default UI. Separately, `UserMenu`'s `<UserButton>` *is* a Clerk prebuilt component — it takes an `appearance` prop, which needs the new token values passed through so its popover doesn't look visually orphaned from the rest of the app.
3. **Onboarding** — the 9-step flow specified in §5 above. Higher complexity than originally scoped (multi-select steps, schema additions) — sequence after auth so the type/motion/card language is already proven.
4. **Dashboard shell + PitchView hero** — *(Superseded — see §9, the dashboard was rebuilt a second time as a command-center layout after the first pass read as "reskinned admin dashboard" rather than a real rethink.)*
5. **Widget library** — restyle the dossier sections (fixture difficulty, form, captaincy, transfers, chips, etc.) around the eyebrow+hairline pattern; keep dnd-kit sortable behavior intact.
6. **Assistant panel** — the dossier-style rework described above; highest complexity, sequenced after the visual language is proven elsewhere.
7. **Settings** — lowest priority visually (utility screen), mostly inherits primitives from step 1.

Note: numbering above matches the *build order*, not the section numbers in this document — §5 (Onboarding flow) is the detailed spec for build step 3.

### Dashboard hero — rough shape

```
┌─────────────────────────────────────────────────────────┐
│ FPL ASSIST         GW23 · deadline in 04:12:09 ●live     │  ← header, mono countdown, pulse dot
├─────────────────────────────────────────────────────────┤
│                                                           │
│                  ⚽  PITCH (hero, full-width)             │  ← signature element
│         chalk-line formation, players fade in            │
│              (C) amber ring on captain                    │
│                                                           │
├─────────────────────────────────────────────────────────┤
│  BENCH ─────────────────────────────────────────────────│  ← eyebrow + hairline, not a boxed card
├─────────────────────────────────────────────────────────┤
│  FORM         FIXTURE DIFFICULTY        CAPTAINCY        │  ← dossier sections, hairline-divided
│  ─────        ──────────────────        ──────────       │
└─────────────────────────────────────────────────────────┘
```

### Assistant panel — rough shape

```
┌───────────────────────────┐
│ MATCH NOTES            ✕  │
├───────────────────────────┤
│ YOU                       │
│ Who should I captain?     │
│                           │
│ ANALYSIS                  │
│ Haaland — heavy fixture   │
│ swing in your favour.     │
│  xGI 0.61   home   ● easy │  ← mono stat chips, tap for source
├───────────────────────────┤
│ Is my bench weak? →       │  ← starting points, analyst-framed
│ Plan my next 3 GWs →      │
└───────────────────────────┘
```

## 7. Component/library approach

- Keep shadcn/ui + Radix primitives as the base (no library swap) — restyle via tokens and `cn()` variants, not a rewrite.
- Keep `@dnd-kit/*` for the sortable widget grid; only the card shell/visual language changes.
- `recharts` chart theming (colors, gridlines, tooltips) gets updated to the new token set as part of step 5 — currently unstyled/default-themed charts are one of the more visibly "generic" parts of the app today.
- `framer-motion` is used for the specific, named motion vocabulary in §2 (chalk-line, pulse, hover) — not ad hoc per-component animation choices.

## 9. Dashboard v2 — command center (supersedes §6 step 4)

The first dashboard pass kept the original stacked layout (header → team bar → metrics → pitch → bench → widget grid) and only swapped colors/fonts/radius. Correctly rejected as "not a redesign." Rebuilt from first principles:

**Layout** — a named-area CSS grid (`.command-grid` in `globals.css`), pitch centered and dominant, six compact insight tiles flanking it (three per side on desktop, horizontal-scroll row on mobile), a three-column strip below (upcoming fixtures / season timeline / squad news), and the original 12-widget grid demoted to a collapsed-by-default "More Insights" tray beneath everything — reachable, not competing for attention.

**Widget archetype ("desktop widget," not a dashboard card)** — `CommandTile` (`src/components/dashboard/CommandTile.tsx`): a thin colored edge (turf/floodlight/offside/accent), one eyebrow label, one bold headline, one supporting line. No box-within-a-box, minimal padding, answers exactly one question. Six tiles: Captain, Transfer In, Fixture Swing (left); This Gameweek, Chip Strategy, Squad Rating (right). All computed from real fetched data (`CommandCenterSection.tsx`, a server component reusing the existing `server-fetcher.ts` + the scoring formula already used by `BestPlayersToBuyWidget`) — no invented/fake data, no LLM call.

**Pitch as the actual centerpiece** — `PitchView`/`PlayerCard` rebuilt: correct real-pitch proportions (0.648 width:height, not an arbitrary box), richer grass rendering (mowing-stripe bands + floodlight vignette), and players are now genuinely interactive: hover shows a quick hover-card (name/position/points) distinct from the full tap-to-open dialog, drag-with-spring-snapback for tactile feel (visual-only — there's no transfer-write backend to persist a dragged position against, so this is a delight interaction, not a squad editor; noting that explicitly since it's a real scope boundary), and `layout` animation so formation changes reflow smoothly instead of snapping.

**Motion** — `AnimatedNumber` (spring-based counter) for GW points and squad rating; the widget tray's drag-and-drop kept its native HTML5 mechanism (a true 2D-grid sortable via framer's `Reorder` doesn't fit — `Reorder` is 1D-list-only) but gained `layout` spring animations so reordering now actually animates instead of snapping; page-load fade-in on the loaded-team state.

**Known scope boundary**: `@dnd-kit/*` is in `package.json` and referenced by CLAUDE.md/this doc, but was never actually imported anywhere in `src/` — the widget grid has always used native HTML5 drag-and-drop. Left as-is (not a redesign-relevant cleanup); flagging so it isn't mistaken for a regression.

## 10. Dashboard v3 — the 10-second decision screen (supersedes §9)

v2's "command center" was correctly rejected as reorganization, not redesign: ~10 information zones (6 tiles, 3-part bottom strip, a collapsed-but-present 12-widget tray), plus a manufactured "Squad Rating" metric with no real basis. Rebuilt around a much harder constraint: **the dashboard answers exactly three questions, nothing else lives here.**

**Removed entirely** (not relocated, not collapsed — gone from the dashboard; where this stuff eventually lives is a separate decision): Squad Rating (invented composite, banned outright), the "More Insights" tray and all 12 original analysis widgets, the fixtures/timeline/news bottom strip, the standalone MetricsBar row, the separate team-info row (folded into the header instead — one header zone, not two).

**What's left**: header (logo, crest+team+formation, GW+deadline+live — one line, doubles as "what's most important before the deadline"), three `CommandTile`s (`DecisionTiles.tsx`, a server component), and the pitch+bench. That's the whole page.

**The three tiles**, each real, each already-existing logic, not new statistics:
- **Captain** — highest next-fixture xP among the starting XI (same calc as before).
- **Transfer In** — top-scoring available player using the exact composite score `BestPlayersToBuyWidget` already computes (form + fixture difficulty + value + xP), now also surfacing free transfers and bank since that's the context needed to act on it.
- **Alert** — a real squad injury/doubt (from `player.news`/`status`, already-fetched data) if one exists among the starting XI; otherwise the squad's biggest fixture-difficulty swing. One slot, most-urgent-wins, instead of separate injury and fixture tiles.

**Pitch corner arcs were factually wrong** (flagged by the user, confirmed by re-deriving the SVG elliptical-arc math by hand — the flag combination was ambiguous). Rebuilt using verified cubic-Bézier quarter-circle geometry instead of hand-picked arc flags, plus the whole pitch redrawn to true 105m×68m proportions at an exact 5-units/metre scale (previously an eyeballed approximation).

**Drag-and-drop**: the user's instruction assumed an existing dnd-kit-based drag system to preserve. There wasn't one — `@dnd-kit/*` was an installed-but-never-imported dependency (confirmed by grep), and v2's pitch drag used `framer-motion`'s free-form `drag` prop instead. Flagged this directly and asked; the user chose to build real dnd-kit now. Implemented as same-row/same-bench sortable reordering (`@dnd-kit/core` + `@dnd-kit/sortable`, one `DndContext` per position row and one for the bench) — deliberately not cross-row or bench↔starting-XI swaps, since that would require FPL substitution-legality logic (valid formation counts, GK-for-GK only, etc.) that's out of scope for a visual redesign and has no backend to persist against anyway.

## 8. Open items to confirm before/alongside implementation

- **Auth is currently unenforced** (`src/_proxy.ts` is inert, `page.tsx`'s `auth()` check is commented out — see `CLAUDE.md`). Recommend restoring this either right before or right after step 2 (auth screens), since redesigning sign-in/sign-up is a natural moment to verify the full auth flow end-to-end.
- ~~Confirm whether the current purple theme...~~ **Resolved**: purple stays as a selectable theme (`"Classic"`), `turf`/`dugout` is now the default. Done in step 1.
- ~~Confirm Archivo + IBM Plex Sans/Mono...~~ **Resolved**: confirmed, implemented in step 1.
- ~~Onboarding schema additions...~~ **Resolved**: `experienceLevel`, `focusAreas`, `riskProfile`, `notificationPrefs`, `favoriteClub` added to `convex/schema.ts`'s `users` table, plus a `completeOnboarding` mutation in `convex/users.ts` that persists all of it in one write. Done in step 3.
- Step 2 (auth) established the visual/motion language — no card, narrow immersive column, `AnimatePresence` step transitions, chalk-line-style focus underlines — and step 3 (onboarding) now reuses it directly (`auth-ambient` background, `max-w-90` column, shared `easeOut`/`stagger` motion primitives). Worth extracting the truly shared pieces (`ContinueButton`, ambient background wrapper) into a common location if step 4+ keeps reaching for them, rather than duplicating between `components/auth` and `components/onboarding`.
