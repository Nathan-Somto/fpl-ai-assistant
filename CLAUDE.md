# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm** (`packageManager` field pins `pnpm@10.18.1`; a `package-lock.json` also exists but is not the source of truth — use pnpm).

```bash
pnpm dev            # start Next.js dev server
pnpm build           # production build
pnpm start           # run production build
pnpm lint            # eslint (flat config, eslint.config.mjs)
```

There is no `test` script. `jest` + `ts-jest` + `@types/jest` are installed and test files exist (`src/components/auth/__tests__/auth-flow.test.ts`, `src/services/fpl/__tests__/client.test.ts`, `src/services/fpl/__tests__/rate-limiter.test.ts`), but there is no `jest.config.*` at the repo root. Running tests currently requires configuring/invoking jest directly (e.g. `npx jest <path>`) — check for a config before assuming one exists.

Convex backend functions live in `convex/` and are deployed/synced with the Convex CLI (`npx convex dev` / `npx convex deploy`), separate from the Next.js app.

## Architecture

**Stack**: Next.js 16 (App Router) + React 19, Clerk 6 (auth & billing), Convex 1.31 (backend/DB), Tailwind v4 (CSS-first config, no `tailwind.config.js`), shadcn/ui on Radix, Vercel AI SDK (`ai` + `@ai-sdk/openai`) for the assistant, `recharts` for charts, `framer-motion` for animation, `@dnd-kit/*` for the sortable widget grid,
Nexus-UI for the ai chat interface

### Route structure
- `(auth)` route group: `/sign-in`, `/sign-up` (+ `sso-callback` subroutes), shared centered-card layout.
- `(protected)` route group: `/dashboard`, `/onboarding`, `/settings`, wrapped in a `BottomTabNav` layout.
- `/` (`src/app/page.tsx`) is a server component that redirects to `/dashboard`.
- `/api/fpl` (`src/app/api/fpl/route.ts`) is a Next.js Route Handler that proxies and caches the official FPL API (in-memory cache: 5 min for `bootstrap-static/`, 15 min for `fixtures*`), with its own rate limiter and CORS headers.

### Auth/route protection is currently disabled — read this before touching routing
Next.js 16 renamed the middleware convention from `middleware.ts` to `proxy.ts`. This repo's route-protection logic lives in that file, but on the current branch it has been renamed to `src/_proxy.ts` (underscore-prefixed), which Next.js does not recognize as a special file — so **no route protection currently runs**. `src/app/page.tsx`'s `auth()` check is also commented out and unconditionally redirects to `/dashboard`. The intended logic (visible commented-out in `_proxy.ts` and `page.tsx`) is: unauthenticated users get redirected to `/sign-in`; authenticated users without a completed onboarding get sent to `/onboarding`; `/dashboard`/`/assistant` require completed onboarding. Restore this (rename back to `proxy.ts`, uncomment the matcher entries and the `auth()` branch) before considering auth "done" — this is almost certainly a deliberate temporary state for in-progress redesign work, not the intended shipped behavior.

### Convex + Clerk wiring
- `convex/auth.config.ts` expects a Clerk JWT template named `"convex"` (`CLERK_JWT_ISSUER_DOMAIN` env var).
- Client-side: `src/components/providers/index.tsx` composes `ConvexProviderWithClerk` (using Clerk's `useAuth`) inside `ThemeProvider`, and is mounted once in the root layout inside `ClerkProvider`.
- Server-side auth helpers: `src/lib/auth.ts` (`getAuthUserId`, `requireAuth`), and `convex/auth.ts` (`getCurrentUserId`, `getCurrentUserOrThrowError` via `ctx.auth.getUserIdentity()`).
- **Two independent Convex clients exist**: the provider's client in `src/components/providers/index.tsx`, and a second standalone `ConvexReactClient` in `src/lib/convex.ts` that also exports a symbol named `api` — distinct from the generated `api` object in `convex/_generated/api`. Be careful not to conflate the two `api` imports when working in this area.
- `convex/schema.ts`: `users` (keyed by `clerkId`, holds `fplId`, `onboardingComplete`, assistant/theme prefs), `chatSessions`, `chatMessages`.

### FPL data fetching is duplicated across two layers
1. `convex/fpl.ts` — Convex actions (`fetchFPLData`, `validateFPLId`) that call `https://fantasy.premierleague.com/api` directly.
2. `src/services/fpl/*` (client/wrapper/rate-limiter/server-fetcher) + `src/app/api/fpl/route.ts` — a separate Next.js-side fetch/cache/rate-limit stack used by onboarding and the dashboard.

These aren't wired together; know which one a given call site is using before changing FPL-fetching behavior.

### Component organization
`src/components/ui/` holds shadcn/Radix primitives (`components.json`: style `new-york`, base color `neutral`, RSC enabled, aliases `@/components`, `@/components/ui`, `@/lib`, `@/hooks`). Everything else is grouped by feature: `assistant/` (chat overlay: `ChatSheet`, `ChatView`, `ChatMessage`, `ChatInput`, `FloatingChatButton`), `dashboard/` (`PitchView`, `PlayerCard`, `BenchRow`, `MetricsBar`), `widgets/` (one file per dashboard widget — fixture difficulty, form, captaincy, transfer trends, team value, differentials, points projection, chip advisor, mini league, price change, best-buys, GW history — each paired with a `*Skeleton` loading component, plus `SortableWidgetGrid` for the dnd-kit-based reorderable layout), `settings/`, `auth/`, `layout/` (`BottomTabNav`), `providers/`.

The dashboard page (`src/app/(protected)/dashboard/page.tsx`) server-renders the widget section inside `Suspense` with per-widget skeleton fallbacks, then renders the client-side `DashboardClient` (team header/pitch/bench/metrics) around that server-rendered `widgetsSlot`.

### Theming
Tailwind v4 theme tokens are defined in `src/app/globals.css` in two layers: the standard shadcn OKLCH palette (`--background`, `--primary`, `--card`, `--sidebar-*`, chart colors, `:root`/`.dark`), and a separate custom, runtime-switchable accent layer (`--accent-primary`, `--app-bg`, `--surface`, `--border-theme`, default purple `#7c3aed`) driven by `ThemeProvider`/`useSettings` and persisted to `localStorage`. Several components reference these custom vars via inline `style` in addition to Tailwind utility classes — check both when changing the color system.

### Known rough edges (from current code, not exhaustive)
- Settings' AI API key storage (`src/components/settings/ApiKeySection.tsx` / `useSettings`) obfuscates the key with a hardcoded XOR key + base64 — flagged in-code with `// TODO: remove hard coded key`. Not real encryption; don't treat it as a secure storage mechanism.
- `src/proxy.ts` / `src/_proxy.ts` — see the route-protection section above.
