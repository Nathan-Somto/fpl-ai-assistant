# AI Assistant — Design Spec

Status: design approved, not yet implemented. Source of truth for the next implementation pass.

## Context

The dashboard (see `doc/DASHBOARD_IMPLEMENTATION.md`) is the app's decision surface — it tells the user what to do this gameweek and why, using real computed data, no AI involved. The Assistant is the *only* AI feature in the application; Builder, Compare, and Projections are explicitly AI-free. Its job is deeper reasoning on demand — a football analyst the user can have a conversation with, backed by tools rather than an LLM working from general knowledge alone.

This spec covers product/UX design only. No implementation in this pass.

### Relationship to existing docs

Two older planning docs already exist for this feature and are being explicitly reconciled here, not silently ignored:

- **`doc/AI_ASSISTANT_UI_IMPLEMENTATION_PLAN.md`** — describes a mobile-first floating-button + bottom-sheet chat pattern. **Superseded by this spec's presentation layer.** The floating button and bottom sheet are replaced by a dedicated `/assistant` page (see §1). Reasoning below.
- **`doc/AI_ASSISTANT_ARCHITECTURE_IMPLEMENTATION_PLAN.md`** — describes the backend flow: Convex actions calling the Vercel AI SDK's `streamText()`, streaming persisted to the existing `chatSessions`/`chatMessages` tables. **The streaming/persistence mechanics are still compatible; the provider/key model described there is not and must not be carried forward.** That doc's client layer explicitly passes a per-user "encrypted API key + provider + model" from `localStorage` into the Convex action — i.e. bring-your-own-key. That's the wrong direction now: see "AI Provider & Billing Model" below. The schema point still holds — `chatMessages.role: "user" | "assistant" | "tool"` plus optional `toolName`/`toolInput`/`toolOutput` fields already anticipated tool-calling and needs no change.

## Key decisions (already made, not open questions)

- **Entry point**: dedicated `/assistant` page, not an overlay/sheet. The sidebar's "Assistant" item goes from disabled/"Soon" to a real, enabled nav item. The dashboard's existing floating Sparkles button (currently non-functional) is repurposed as a shortcut that navigates to `/assistant`, rather than opening its own surface — one backend, one UI, not two chat surfaces to maintain.
- **Personality**: a small preset selector (not a custom-prompt field, not trait sliders) — three presets, **Cautious / Balanced / Bold**, mapped 1:1 onto the `riskProfile` field already captured at onboarding. New users arrive with a persona already set. Personality changes tone and framing only — never the underlying facts, scores, or recommendations, which come from the same scoring functions the dashboard uses.
- **Memory**: per-conversation context only for v1. No automatic cross-session memory. Cross-session reference happens only when the user explicitly asks, via a `searchPastConversations` tool (§7, §9).
- **Conversation routing**: client-side state within `/assistant`, not `/assistant/[id]` routes, for v1. A URL param for deep-linking a specific conversation is a straightforward later addition, not needed now.

---

## 0. AI Provider & Billing Model

**This is a correction to the older architecture doc, stated explicitly because it changes several downstream decisions.** This product is moving toward a paid SaaS model — users will eventually pay for access, via Clerk Billing (already a project dependency). That means:

- **The app holds its own LLM provider API key(s), server-side** (Convex environment variables / secrets). Users never enter, see, or manage a provider API key. This replaces the older architecture doc's per-user "encrypted key in localStorage, passed to the Convex action" flow entirely — that flow is bring-your-own-key, which is the model being moved away from.
- **Existing code note**: `src/components/settings/ApiKeySection.tsx` and `useSettings` currently implement exactly that BYOK flow (a user-pasted key, obfuscated with a hardcoded XOR key in localStorage — already flagged as a rough edge in `CLAUDE.md`). That component's purpose goes away under this model and should be removed or repurposed at implementation time, not left in place alongside a server-held-key architecture.
- **Access is plan-gated, not key-gated.** Whether a user can use the Assistant at all, which model tier they get, and how much usage they're allowed per period are functions of their subscription, not a key they supplied. Settings' "AI Configuration" section changes shape accordingly: no API key field; a model/tier selector may remain if the plan structure offers meaningfully different models per tier, but it selects among *entitled* options, not an arbitrary provider key.
- **Full billing UI is explicitly out of scope for this spec** (see "Out of Scope"). Plan management, checkout, Clerk Billing integration, and pricing itself need their own design pass. What *is* in scope here is making sure the Assistant's own UX doesn't contradict this direction and has a designed response for the one moment that unavoidably intersects with it: a user hitting a usage limit (§13).

---

## 1. Information Architecture

```
/assistant                              ← new top-level protected route, sibling to /dashboard, /settings
  sidebar "Assistant" item: enabled, links here
  dashboard's floating Sparkles button: navigates here (no longer a placeholder)
```

No sub-routes per conversation in v1. Settings gains one new field (persona) in the existing AI Configuration section, alongside the model selector and assistant name that already live there — the API key field goes away under the provider model in §0.

## 2. Page Layout

The app's existing fixed left sidebar (already built, 76px expanded / 60px collapsed) is untouched. The remaining viewport gets generous padding — 24px on smaller desktop widths, up to 40px on wide screens — on all sides, containing the floating workspace:

```
┌────┬───────────────────────────────────────────────┐
│    │  ← 24–40px margin, all sides →                  │
│ Nav│  ┌─────────────────────────────────────────┐    │
│ 76 │  │ rounded-3xl · hairline border · soft      │    │
│ px │  │ shadow · blur · ambient gradient at base  │    │
│    │  │ ┌──────────┬───────────────────────────┐ │    │
│    │  │ │ Convo    │  Active conversation        │ │    │
│    │  │ │ list     │                              │ │    │
│    │  │ │ ~260px   │                              │ │    │
│    │  │ └──────────┴───────────────────────────┘ │    │
│    │  └─────────────────────────────────────────┘    │
└────┴───────────────────────────────────────────────┘
```

Workspace container: `rounded-3xl`, hairline `border-border-theme`, a restrained low-opacity shadow, backdrop blur, height `calc(100vh - 2×margin)`. Background continuity: reuses the existing `.auth-ambient` slow-breathing ambient-glow technique (already built for auth/onboarding), toned down, anchored near the bottom of the workspace rather than the top — the explicit "reuse the onboarding gradient" requirement, implemented via an existing CSS pattern rather than a new one.

## 3. Conversation List (internal rail, ~260–280px)

- "New chat" as a clear primary action at the top, not buried in a menu.
- A lightweight search field below it — included from v1, not deferred, since "session history" is a stated core capability and history without search stops being useful past a couple dozen conversations.
- Conversations grouped by recency: Today / Yesterday / Previous 7 Days / Older.
- Each row: auto-generated title, relative timestamp, rename/delete behind a hover-revealed kebab menu (not always-visible icons).
- Active conversation gets the same left-edge accent-bar treatment already used for selection/highlight states elsewhere in this app (`CommandTile`, the Chip Strategy highlight) — reused, not reinvented.
- The rail is independently collapsible (separate from the app's outer nav sidebar), same spring stiffness/damping as the outer sidebar's collapse.

## 4. New Chat Flow

Clicking "New chat" does not navigate — it clears the active pane to the empty state (§11) and deselects any highlighted history item. No modal, no confirmation — instant, matching the "premium workspace" feel over a heavier "create new item" flow.

Once the user sends their first message, a conversation is created with a placeholder title ("New conversation"). The title updates in place once generated — see §16 for the recommended cheap-title-generation approach (first ~6–8 words of the message, not a dedicated LLM call) — via a brief opacity cross-fade, not a layout shift.

`⌘K` / `Ctrl+K` opens a new chat — matches the power-user expectations set by Cursor and Claude Desktop, both named as reference points for this feature.

## 5. Suggested Prompts

Shown only in the empty/new-chat state; gone once a conversation has messages.

Two hard requirements:
1. **Not generic.** No "What can you help with?" filler. Genuinely FPL-specific, and where possible personalized from data the dashboard already computed — "Should I captain Haaland this week?", "Explain my Chip Strategy recommendation," "Is my bench weak this gameweek?" A prompt that references an existing dashboard recommendation directly reinforces the product's own philosophy (dashboard recommends, assistant explains).
2. **Not chat-bubble pills.** Rendered as a short list of clickable rows with a leading icon — the same hairline-row pattern already used for Best Captaincy Options and similar dashboard lists. Rounded suggestion pills are the most common "generic chatbot" visual tell and are explicitly avoided.

See §16 for the recommendation that this pool rotates rather than staying static.

## 6. Chat Message Architecture

Three distinct content types per message, each rendered differently — not one generic bubble:

- **Prose** — markdown-rendered text.
- **Tool activity** — a separate visual unit (§7), never inline text.
- **Player/team references** — when the assistant mentions a specific player, render an inline interactive chip that opens the *existing* `PlayerDetailDialog` component on click, rather than a plain name in a sentence. Reuses UI that already exists; makes AI responses feel connected to the rest of the app.

Voice: verdict first, then short stat-cited reasoning points — not a wall of prose. This is a principle already established in this app's design language and should carry into the assistant, not diverge from it.

**Nexus UI mapping** (the project's shadcn-style AI interface primitives — see the `nexus-ui` skill) — use the matching primitive for each job rather than improvising new components:

| Need | Nexus UI primitive |
|---|---|
| Base message/thread rendering | `message`, `thread` |
| Collapsible "why" reasoning blocks | `reasoning` |
| Tool execution UX | `tool`, `chain-of-thought` |
| Streaming/in-progress text | `text-shimmer` |
| Composer, suggested prompts | `prompt-input`, `suggestions` |
| Stat-cited reasoning points | `citation` |

## 7. Tool Execution UX

**Tools wrap existing decision logic, not new speculative engineering.** The phase-1 tool set is direct wrappers around scoring functions already live in the dashboard's server components:

| Tool | Wraps |
|---|---|
| `getCaptainRecommendation` | `DecisionTiles`' captain logic |
| `getTransferSuggestion` | `DecisionTiles` / `BestPlayersToBuy`'s composite score |
| `getChipStrategy` | `ChipStrategy`'s state logic |
| `getFixtureDifficulty` | `FixtureDifficulty`'s per-team fixture data |
| `getDifferentials` | `DifferentialFinder`'s scoring |
| `getGameweekHistory` | `GameweekProgression`'s data source |
| `searchPastConversations` | new — cross-session reference, only called when explicitly asked (§9) |

This guarantees the assistant's reasoning and the dashboard's recommendations come from the same source of truth — no divergent logic, no risk of the assistant contradicting the dashboard. See §16 for the fresh-recompute-vs-cache decision this implies.

**Visual treatment**: a running tool call is a small card in the message stream — icon + verb phrase ("Checking fixture difficulty…") with the shimmer treatment while active. Once resolved, it collapses to a one-line summary ("✓ Checked fixtures for 6 teams"), expandable to inspect the raw result. Multiple tool calls in sequence render as a short vertical step list (chain-of-thought style) above the final answer — transparency about what was checked, not a raw technical log and not hidden entirely.

## 8. Streaming Response UX

Sequence: user sends → tool-call steps appear and resolve (if any) → text answer streams in below them. Token streaming uses the AI SDK's native stream. The in-progress state uses the `text-shimmer` treatment, not bouncing "typing" dots. A "Stop" affordance replaces "Send" while streaming is active. Once complete, copy/regenerate/feedback actions appear on hover at the end of the message, not as persistent chrome.

## 9. Conversation Memory UX

Per-conversation only, as decided. Within an active conversation, the full thread is the memory — no special UI beyond normal scrollback.

Explicit cross-session reference ("what did we discuss about my defense last week?") is handled by the `searchPastConversations` tool. When the assistant pulls from a past conversation, it shows a small citation-style reference chip ("From your conversation on Nov 2") that jumps to that conversation in the list if clicked.

No memory-management settings panel is needed for v1 — there's no persistent memory store to manage. (If auto cross-session memory is added later, that's the point a "Manage memory" panel becomes necessary.)

**Long-conversation edge case**: when a conversation approaches the model's context window limit, older turns get summarized rather than silently truncated or erroring. Show a subtle "earlier messages summarized" divider in the scrollback so the user knows the assistant may not have the literal full thread anymore.

## 10. Personality Customization

Three presets — **Cautious / Balanced / Bold** — mapped directly onto the existing `riskProfile` onboarding field (no new enum). New users start with a persona already set from onboarding.

Guardrail, stated explicitly because it matters: **personality affects tone and framing, never the underlying facts.** "Bold" leans into confidently recommending differentials and aggressive chip timing; "Cautious" hedges more and favors proven picks — but the xP numbers, fixture difficulty, and scores are identical regardless of persona.

Location: added as a new field in Settings → AI Configuration, alongside the existing model selector and assistant name (no API key field — see §0) — reusing an existing surface rather than inventing a new settings location. A small read-only persona indicator in the assistant workspace header opens a quick-switch popover for convenience (reusing the sliding `layoutId` pill pattern already built for `BestPlayersToBuyTabs` / `GameweekProgressionChart`'s tabs), but Settings remains the source of truth.

## 11. Empty State

**Conversation-list level** (zero conversations): a single quiet line — "No conversations yet." Nothing elaborate.

**Active-pane level** (default state, and every "New chat"): this is the one that matters. Explicitly not a giant centered logo + "How can I help you today?" — a small analyst mark, one short plain-spoken headline in the FPL-analyst voice ("What's on your mind this gameweek?"), and then the suggested-prompts list (§5) *is* the content, not decoration underneath a hero. No illustration, no gradient hero graphic, matching how the dashboard's own empty/onboarding states are already handled. If the user has existing conversations, a quiet secondary line ("or continue a recent conversation ↓") nudges attention to the list.

## 12. Loading States

- **Page load** (fetching conversation list): skeleton rows, same `animate-pulse` treatment used across every dashboard widget skeleton.
- **Switching conversations**: 2–3 pulsing skeleton message rows, cross-fading into real content.
- **Gap before the assistant responds** (sent, not yet streaming/tool-calling): reuse the `live-pulse` dot — already this app's established motif for "something real-time is happening" (the gameweek-live indicator uses the identical dot) — next to "Thinking…". Not three bouncing dots.
- **Tool calls and streaming**: covered in §7–8.

## 13. Error States

Reuse the error visual language that already exists — `border-offside/30 bg-offside/10 text-offside` with an `AlertTriangle` icon, the exact pattern `DashboardClient` already uses for team-load failures. No new error UI system for the assistant.

- **A tool call fails** (e.g. FPL data unreachable): that specific tool card shows a failed state in offside red with an honest message ("Couldn't fetch fixture data") and its own retry. The assistant should say it couldn't check something rather than answer as if it had — consistent with this project's standing principle of never manufacturing data.
- **Streaming drops mid-response**: whatever text already streamed stays visible — never discard a partial answer — with retry appended where it cut off.
- **Total connection failure or provider outage** (the app's own server-side key/service has a problem — never framed as something the user needs to fix): the same full-pane offside-bordered banner already established elsewhere, not a new component.
- **Usage limit reached / plan doesn't include Assistant access** — this is a distinct case from the two above and should not use the offside/error treatment. Hitting a plan boundary is expected, by-design behavior, not a failure — using the "something's broken" red would misrepresent it. Use the floodlight tone instead (this app's established "attention, action available" semantic, not "error"), with a direct, non-punitive message and an upgrade path — not a dead end. The specific upgrade flow (pricing, checkout) is out of scope here (§0), but the *moment* of hitting the limit is in scope and needs this designed now rather than falling back to a generic error by default.

## 14. Mobile Adaptation

The floating-workspace-with-margins concept is a desktop pattern; it doesn't translate to a phone (Claude/ChatGPT's own mobile apps go full-screen for the same reason).

- No margins, no rounded container, no ambient background on mobile — full-screen surface.
- The two-pane split becomes single-pane, stack-based navigation: list view *or* conversation view, never both. Tapping a conversation pushes into it with a back affordance.
- `BottomTabNav` stays visible at the conversation-list level (consistent with every other page) but hides while a conversation is actively open, to maximize usable height — a deliberate, justified exception, the same reasoning most messaging apps use for hiding their own chrome mid-thread.
- Suggested prompts trim to 3–4 items instead of 4–6.
- 44px minimum touch targets on tool-call cards, player chips, and menu triggers.

## 15. Micro-interactions & Motion

No new animation vocabulary — everything reuses the motion system already established across the dashboard (`chalk-line`, `live-pulse`, `card-hover`, spring `layout` animations, the `[0.16, 1, 0.3, 1]` easing curve used throughout).

| Moment | Treatment |
|---|---|
| Workspace entrance | Fade + slight rise (same as `DashboardClient`'s content, not chalk-line — that's for section dividers/the pitch) |
| New message appears | Fade + rise, same duration/easing as every other card entrance |
| Tool-call card expand/collapse | Same `AnimatePresence` height animation as the "Why?" expansion on "This Week" |
| Conversation switch | Cross-fade, not a directional slide (no real navigation hierarchy between conversations) |
| Suggested-prompt hover | `card-hover` (translateY −1px + border brighten), verbatim |
| Persona quick-switch | Sliding `layoutId` pill, same as the two existing tab implementations |
| Conversation-list rail collapse | Same spring stiffness/damping as the outer nav sidebar |

## 16. Differentiation Opportunities

1. **Recommendation → conversation deep links** (the centerpiece differentiator). Every recommendation surface on the dashboard gets an "Ask why →" affordance opening a *new* assistant conversation pre-seeded with that exact context. The user never re-explains their situation. Neither ChatGPT nor Claude can do this structurally — they aren't attached to a live decision engine.
2. **Tool transparency styled as analyst work, not API logs** — the chain-of-thought step list (§7) reads like watching a real analyst work through data, not an API call happening.
3. **Persona-colored citations, identical underlying numbers** — see §10's guardrail; the framing changes, the facts never do.
4. **Contextual continuity from entry point** — opening the assistant from the Chip Strategy section (via the deep link in #1) leads the empty state's suggested prompts with chip-related questions specifically. Cheap to build — same context-hint mechanism as #1.

## 17. Suggested Improvements / Open Decisions to Make Consciously

- **Scope boundary as a UX moment.** Since the Assistant is explicitly the app's only AI surface and everything else stays AI-free, off-topic questions should get a graceful redirect ("I'm your FPL analyst — ask me about your team, transfers, or strategy"), not an attempted general-knowledge answer. Design this as a distinct response style now.
- **Fresh recompute vs. cached dashboard values.** Tools wrapping the same scoring functions as the dashboard means there's a small window where a dashboard value (computed minutes ago) and a tool's fresh recompute could differ slightly. Recommendation: tools always recompute fresh and accept minor drift — more honest than serving stale numbers — but this should be a conscious decision at implementation time, not an accident.
- **Cheap title generation.** First ~6–8 words of the user's message, cleaned up, rather than a dedicated LLM summarization call — keeps the placeholder→real-title animation (§4) near-instant instead of needing to bridge a 1–2s gap.
- **Suggested prompts should rotate.** A pool of ~10–12 candidates, weighted by current relevance (don't suggest "explain my chip recommendation" when there isn't one active), rather than the same static 4–6 every time.
- **Accessibility on the streaming region specifically.** `aria-live="polite"` announced once per *completed* message (not per token — too noisy), plus real keyboard navigation on the conversation list (arrow keys + Enter).
- **A feedback hook on tool-backed answers specifically**, not just the message as a whole — thumbs up/down tied to a tool result, to eventually catch when a scoring formula itself needs tuning. Cheap to add the affordance now even if nothing consumes the signal yet; expensive to backfill later.

## Out of Scope (this spec)

- Persistent cross-session auto-memory (considered, deferred — see Key Decisions).
- Trait-slider personality tuning (considered, deferred in favor of presets).
- New routes for Projections/Builder/Compare (unrelated to this feature; those remain disabled "Soon" sidebar items per `doc/DASHBOARD_IMPLEMENTATION.md`).
- **Full billing/subscription design** — plan tiers, pricing, Clerk Billing checkout integration, plan-management UI. §0 establishes the direction (server-held provider keys, plan-gated access) so this spec doesn't design against a contradicted assumption, but the billing product itself needs its own brainstorm and spec.
- Usage/cost visibility as a persistent UI element (e.g. a running token/cost counter) — the *limit-reached moment* is designed (§13), but ongoing usage visibility during normal use is a separate, smaller follow-up decision, not designed here.
- Any actual implementation — this document is design only.
