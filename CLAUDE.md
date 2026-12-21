# THE LEAGUE (DPL 2026) - Project Context

## Overview
Website for DPL (Die Pong League), Northwestern ZBT's league, live at https://dingus.academy, a custom domain on Zach's account (the Vercel address https://theleague-chi.vercel.app also works; www.dingus.academy is not set up). React/TypeScript app with a Supabase backend. It was originally scaffolded in Lovable and is now hosted on Vercel (`vercel.json`), which deploys every push to `main`. The repo (zachieg/theleague) and the Vercel project are on Zach's accounts, and the commissioners are GitHub collaborators who push to `main`. To undo a bad change, `git revert` it and push; collaborators don't have Vercel dashboard access. **The repo is public**, because Vercel's free plan blocks deploys of other authors' commits on private repos. So never commit secrets or personal info, and commit with the user's GitHub noreply email (`<id>+<username>@users.noreply.github.com`), not a personal address. `.env` holds only the public Supabase key, which is fine. The people working on this are league commissioners who are new to coding, so explain things plainly and confirm before anything destructive. Handoff notes are in `HANDOFF.md`, a rebuilt database setup is in `supabase/schema.sql`, and the 2026 data is in `supabase/seed-2026.sql`.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite (SWC)
- **Styling**: Tailwind CSS + shadcn/ui (49 components in `src/components/ui/`)
- **State**: TanStack React Query 5 + Context API (DPLContext)
- **Backend**: Supabase (PostgreSQL + realtime)
- **Animations**: Framer Motion
- **DnD**: @dnd-kit/core + @dnd-kit/sortable
- **Icons**: lucide-react
- **Forms**: react-hook-form + zod

## Commands
```bash
npm run dev      # Vite dev server on http://localhost:8080
npm run build    # Production build (TypeScript + Vite)
npm run lint     # ESLint check
npm run preview  # Preview production build
```

## Project Structure
```
src/
├── pages/              # Route components (lazy-loaded in App.tsx)
│   ├── Index.tsx       # Landing page
│   ├── ThisWeek.tsx    # Live matchups, week management
│   ├── Standings.tsx   # Team standings by group
│   ├── Rankings.tsx    # Drag-to-reorder power rankings
│   ├── TheBook.tsx     # Odds, betting slips, promos, weekly lines
│   ├── LeyjOfTheWeek.tsx # Weekly award spotlight
│   ├── TheBracket.tsx  # 16-team playoff bracket
│   ├── Photos.tsx      # Photo gallery
│   └── NotFound.tsx    # 404 page
├── components/
│   ├── ui/             # shadcn/ui primitives — DO NOT hand-edit, use shadcn CLI
│   └── *.tsx           # Custom components (MatchupCard, TeamRankingCard, etc.)
├── hooks/
│   ├── useAuth.ts      # Commissioner login via Supabase RPC
│   ├── useSupabase.ts  # 50+ CRUD hooks (snake_case ↔ camelCase converters)
│   ├── useGoogleSheet.ts          # Google Sheets data fetching
│   ├── useRealtimeSubscription.ts # Postgres changes → React Query invalidation
│   ├── use-mobile.tsx  # Responsive breakpoint hook
│   └── use-toast.ts    # Toast notifications
├── context/
│   └── DPLContext.tsx   # Central state hub — all data + mutations + auth
├── lib/
│   ├── types.ts         # All TypeScript interfaces + helper functions
│   ├── utils.ts         # cn() utility (clsx + tailwind-merge)
│   ├── queryKeys.ts     # React Query key constants
│   └── data.ts          # Static data
├── integrations/
│   └── supabase/
│       ├── client.ts    # Supabase client instance
│       └── types.ts     # Auto-generated DB types — DO NOT hand-edit
├── App.tsx              # Router + providers (QueryClient, DPLProvider, Tooltip, Toasters)
└── main.tsx             # Entry point
```

## Routes
| Path | Page | Purpose |
|------|------|---------|
| `/` | Index | Landing page |
| `/this-week` | ThisWeek | Live matchups, standings, week management |
| `/standings` | Standings | Team standings grouped by division |
| `/rankings` | Rankings | Drag-to-reorder power rankings |
| `/book` | TheBook | Odds, betting slips, promos, weekly lines, futures |
| `/leyj` | LeyjOfTheWeek | Weekly award spotlight |
| `/bracket` | TheBracket | 16-team playoff bracket |
| `/photos` | Photos | Photo gallery |

## Data Model
- **Teams**: player1, player2, odds, wins/losses, gamesWon/Lost, group
- **Matchups**: team1Id/team2Id, scores, status (upcoming/live/final), week, group
- **Rankings**: teamId, rank, previousRank, notes
- **Bets**: bettor, description, odds, stake, payout, hit status, week
- **Promos**: title, description, odds, active
- **Weekly Lines**: matchupId, team1Odds, team2Odds, spread
- **Leyj Entries**: week, winnerName, description
- **App Config**: currentWeek, weekDateRange, isPlayoffs, groupNames
- **Bracket Matchups**: round, position, seed1, seed2, team1_name, team2_name, score1, score2
- **Week Archive**: week snapshots with matchups + standings

## Key Patterns

### Commissioner Mode
- `isCommissioner` boolean from `useDPL()` context gates ALL edit UI
- Always wrap edit buttons/forms with `{isCommissioner && ...}`
- Commissioner login via Supabase RPC, session in sessionStorage

### Data Source
- **Supabase is the only live data source.** `useGoogleSheet.ts` is a stub that returns empty data, so `DPLContext` always falls back to Supabase.
- The `promos` table doubles as a key-value store: rows with ids starting `__SYSTEM_` hold JSON (futures, weekly lines, standings order/data, per-week matchup ids). Never delete them.
- `bracket_matchups` is missing from the generated `types.ts`; its columns are documented in `supabase/schema.sql`.

### State Management
1. `DPLContext` — single provider for ALL data + mutations
2. React Query — caching, refetching, real-time sync
3. `useSupabase.ts` — 50+ CRUD hooks with snake_case ↔ camelCase converters
4. `useRealtimeSubscription()` — Postgres changes → React Query cache invalidation

### Type Conventions
- **Database columns**: snake_case (e.g. `team1_name`, `is_playoffs`)
- **App interfaces**: camelCase (e.g. `team1Name`, `isPlayoffs`)
- Converter functions at query boundaries in `useSupabase.ts`

### Component Patterns
- Pages use `<AnimatedBackground />` for consistent page chrome
- `<motion.div>` from framer-motion for enter/exit animations
- shadcn/ui `<Dialog>` for modals, `<Tabs>` for sections, `<Table>` for data
- Icons from `lucide-react` — always import individually

### Path Aliases
- `@/` maps to `src/` (configured in vite.config.ts + tsconfig)

## Coding Conventions

### Do
- Use existing hooks from `useSupabase.ts` — don't create new Supabase queries inline
- Use `useDPL()` to access all state — don't import data hooks directly in pages
- Use `cn()` from `@/lib/utils` for conditional Tailwind classes
- Use shadcn/ui components from `@/components/ui/` for all form elements and primitives
- Keep pages as orchestrators — extract complex UI into components
- Use `@/` path alias for all imports

### Don't
- Don't edit files in `src/components/ui/` — these are shadcn/ui managed
- Don't edit `src/integrations/supabase/types.ts` — auto-generated
- Don't bypass DPLContext for data access
- Don't add `strict: true` to tsconfig — codebase isn't strict-ready
- Don't use `any` without good reason — prefer proper typing from `lib/types.ts`

## Environment Variables
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase anon key

## Key Files to Know
| File | Purpose |
|------|---------|
| `src/context/DPLContext.tsx` | Central state + mutations + auth |
| `src/hooks/useSupabase.ts` | All Supabase CRUD hooks (50+) |
| `src/hooks/useGoogleSheet.ts` | Unused stub (returns empty data) |
| `src/hooks/useRealtimeSubscription.ts` | Real-time subscription → cache invalidation |
| `src/lib/types.ts` | All TypeScript interfaces + helpers |
| `src/integrations/supabase/types.ts` | Auto-generated DB types (don't edit) |
| `src/pages/TheBook.tsx` | Most complex page (tabs, DnD, dialogs, inline editing) |
| `tailwind.config.ts` | Custom colors (gold, silver, bronze, success, live) |

## Starting a New Season
Much of a season's content is hardcoded, so a new season needs code edits plus some data resets. When asked to "set up the site for <year>", cover all of these:

**Code (hardcoded season content):**
- `src/pages/ThisWeek.tsx`: `weekDateRanges` and the `week1Matchups`/`week2Matchups`/`week3Matchups` arrays. The page takes its matchup list from these arrays and only merges saved scores onto them by id. Also update the default `selectedWeek`.
- `src/pages/Standings.tsx`: `DEFAULT_STANDINGS`, which is used only when the saved `__SYSTEM_STANDINGS_DATA__` row is missing.
- `src/pages/TheBook.tsx`: `DEFAULT_FUTURES_DATA` and `DEFAULT_WEEKLY_LINES`, which are fallbacks for the saved `__SYSTEM_FUTURES_PLAYOFFS__` and `__SYSTEM_WEEKLY_LINES__` rows.
- "DPL 2026" text in `index.html` (title and meta tags), `src/components/Navigation.tsx`, `src/pages/Index.tsx` and `src/pages/Photos.tsx`. Also "Last updated" in `src/pages/Rankings.tsx`, the hardcoded "Week 2 Winner" in `src/pages/LeyjOfTheWeek.tsx`, and the fallback date range in `src/context/DPLContext.tsx`.
- The Dropbox link in `src/pages/Photos.tsx`.

**Data (live Supabase, writable with the public key in `.env`):**
- `promos` rows `__SYSTEM_WEEK_{1,2,3}_ID`, `__SYSTEM_THIS_WEEK__` (legacy), `__SYSTEM_STANDINGS_DATA__`, `__SYSTEM_STANDINGS_ORDER__`, `__SYSTEM_FUTURES__`, `__SYSTEM_FUTURES_PLAYOFFS__`, `__SYSTEM_WEEKLY_LINES__`. Saved rows override the code defaults, so reset or overwrite them. Keep the regular promos.
- `teams` and `rankings` power the Power Rankings page, and there is **no UI to add or delete teams**. Change them with a small supabase-js script (delete `rankings` before `teams`).
- `bracket_matchups` (15 rows, ids like `br-r1-5`): clear the names, seeds and scores; don't delete the rows. Also clear `bets`, `leyj_entries`, `weekly_lines`, `matchups` and `week_archive`, and reset `app_config` (`current_week` 1, `is_playoffs` false).
- **Before deleting anything, export the old season** to `supabase/data-<year>/` (see how `data-2026/` was made: read each table with the public key, and skip `app_config.commissioner_password_hash`).
