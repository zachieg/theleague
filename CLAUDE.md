# THE LEAGUE (DPL 2026) - Project Context

## Overview
Fantasy esports league management platform for Northwestern ZBT. Full-stack React/TypeScript app with Supabase backend and Google Sheets integration.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite (SWC)
- **Styling**: Tailwind CSS + shadcn-ui components
- **State**: TanStack React Query + Context API (DPLContext)
- **Backend**: Supabase (PostgreSQL) + Google Sheets (dual-source)
- **Animations**: Framer Motion
- **DnD**: @dnd-kit (ranking reordering)

## Project Structure
```
src/
├── pages/           # Route components (Index, ThisWeek, Rankings, TheBook, LeyjOfTheWeek)
├── components/
│   ├── ui/          # shadcn-ui components (60+)
│   └── *.tsx        # Custom components (MatchupCard, TeamRankingCard, etc.)
├── hooks/           # Custom hooks (useAuth, useGoogleSheet, useSupabase)
├── context/         # DPLContext - central state provider
├── lib/
│   ├── types.ts     # TypeScript interfaces
│   ├── utils.ts     # Utility functions
│   └── googleSheetConfig.ts
├── integrations/
│   └── supabase/    # Client & auto-generated types
├── App.tsx          # Router setup
└── main.tsx         # Entry point
```

## Routes
| Path | Page | Purpose |
|------|------|---------|
| `/` | Index | Landing page |
| `/this-week` | ThisWeek | Live matchups, standings, week management |
| `/rankings` | Rankings | Drag-to-reorder power rankings |
| `/book` | TheBook | Odds, betting slips, promos |
| `/leyj` | LeyjOfTheWeek | Weekly award spotlight |

## Data Model
- **Teams**: player1, player2, odds, wins/losses, gamesWon/Lost, group
- **Matchups**: team1Id/team2Id, scores, status (upcoming/live/final), week, group
- **Rankings**: teamId, rank, previousRank, notes
- **Bets**: bettor, description, odds, stake, payout, hit status, week
- **Promos**: title, description, odds, active
- **Weekly Lines**: matchupId, team1Odds, team2Odds, spread
- **Leyj Entries**: week, winnerName, description
- **App Config**: currentWeek, weekDateRange, isPlayoffs, groupNames

## Key Patterns

### Dual Data Source
- **Google Sheets**: Primary source for Teams, Matchups, Rankings, Config (allows non-technical editing)
- **Supabase**: Primary for Bets, Promos, Lines, Leyj; fallback for all others
- Graceful fallback if either source unavailable

### State Management
1. `DPLContext` (`src/context/DPLContext.tsx`) - Central hub for all data and mutations
2. React Query handles caching and real-time sync
3. Custom hooks in `src/hooks/useSupabase.ts` (50+ CRUD hooks)
4. Real-time subscriptions via `useRealtimeSubscription()`

### Type Conventions
- Database: snake_case
- App: camelCase
- Converters handle transformation at query boundaries

### Authentication
- Commissioner password login via Supabase RPC
- Session stored in sessionStorage (non-persistent)
- Gated features: editing scores, rankings, week advancement, all admin actions

## Key Files to Know
- `src/context/DPLContext.tsx` - All state and mutations
- `src/hooks/useSupabase.ts` - All Supabase CRUD hooks
- `src/hooks/useGoogleSheet.ts` - Google Sheets data fetching
- `src/lib/types.ts` - All TypeScript interfaces
- `src/integrations/supabase/types.ts` - Auto-generated DB types
- `src/lib/googleSheetConfig.ts` - Sheet ID and tab config

## Commands
```bash
npm run dev      # Dev server on port 8080
npm run build    # Production build
npm run lint     # ESLint check
```

## Environment Variables
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Notable Features
- Drag-and-drop ranking reordering
- Real-time live game indicators (pulsing badge)
- Week progression with archive snapshots
- Inline editing for team records, odds, notes
- Movement indicators on rankings (up/down arrows)
- Confetti animations on LEYJ page
- Dark/light theme toggle
- Mobile-responsive design
