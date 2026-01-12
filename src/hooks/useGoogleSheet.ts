import { Team, Matchup, RankingEntry } from '@/lib/types';

interface GoogleSheetData {
  isLoading: boolean;
  error: Error | null;
  isSheetDataAvailable: boolean;
  teams: Team[];
  matchups: Matchup[];
  rankings: RankingEntry[];
  config: {
    currentWeek: number;
    weekDateRange: string;
    isPlayoffs: boolean;
  };
}

// Stub hook - Google Sheets integration not configured
// This returns empty data so Supabase is used as the primary source
export function useGoogleSheetData(): GoogleSheetData {
  return {
    isLoading: false,
    error: null,
    isSheetDataAvailable: false,
    teams: [],
    matchups: [],
    rankings: [],
    config: {
      currentWeek: 1,
      weekDateRange: 'January 5-12, 2026',
      isPlayoffs: false,
    },
  };
}
