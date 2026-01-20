import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { Team, Matchup, RankingEntry, Bet, Promo, WeeklyLine, LeyjEntry } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';
import { useGoogleSheetData } from '@/hooks/useGoogleSheet';
import {
  useTeams, useUpdateTeam, useAddTeam, useDeleteTeam,
  useMatchups, useUpdateMatchup, useAddMatchup, useDeleteMatchup,
  useRankings, useUpdateRanking, useReorderRankings,
  useBets, useUpdateBet, useAddBet, useDeleteBet,
  usePromos, useUpdatePromo, useAddPromo, useDeletePromo,
  useWeeklyLines, useUpdateWeeklyLine, useAddWeeklyLine, useDeleteWeeklyLine,
  useLeyjEntries, useUpdateLeyjEntry, useAddLeyjEntry, useDeleteLeyjEntry,
  useAppConfig, useUpdateAppConfig,
  useWeekArchive, useAddWeekArchive,
} from '@/hooks/useSupabase';
import { supabase } from '@/integrations/supabase/client';

export interface WeekData {
  matchups: Matchup[];
  standings: { teamId: string; wins: number; losses: number; gamesWon: number; gamesLost: number }[];
  dateRange: string;
  isArchived: boolean;
}

export interface StandingsTeam {
  id: string;
  name: string;
  wins: string;
  losses: string;
  seriesScore: string;
}

export interface StandingsGroup {
  name: string;
  teams: StandingsTeam[];
}

interface DPLContextType {
  isLoading: boolean;
  error: Error | null;
  teams: Team[];
  matchups: Matchup[];
  rankings: RankingEntry[];
  bets: Bet[];
  promos: Promo[];
  weeklyLines: WeeklyLine[];
  leyjEntries: LeyjEntry[];
  currentWeek: number;
  weekDateRange: string;
  weekArchive: Record<number, WeekData>;
  isPlayoffs: boolean;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isCommissioner: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  addTeam: (team: Omit<Team, 'id'>) => void;
  deleteTeam: (id: string) => void;
  updateMatchup: (id: string, updates: Partial<Matchup>) => void;
  addMatchup: (matchup: Omit<Matchup, 'id'>) => void;
  deleteMatchup: (id: string) => void;
  updateRanking: (teamId: string, updates: Partial<RankingEntry>) => void;
  reorderRankings: (rankings: RankingEntry[]) => void;
  updateBet: (id: string, updates: Partial<Bet>) => void;
  addBet: (bet: Omit<Bet, 'id'>) => void;
  deleteBet: (id: string) => void;
  updatePromo: (id: string, updates: Partial<Promo>) => void;
  addPromo: (promo: Omit<Promo, 'id'>) => void;
  deletePromo: (id: string) => void;
  updateWeeklyLine: (id: string, updates: Partial<WeeklyLine>) => void;
  addWeeklyLine: (line: Omit<WeeklyLine, 'id'>) => void;
  deleteWeeklyLine: (id: string) => void;
  updateLeyjEntry: (id: string, updates: Partial<LeyjEntry>) => void;
  addLeyjEntry: (entry: Omit<LeyjEntry, 'id'>) => void;
  deleteLeyjEntry: (id: string) => void;
  setCurrentWeek: (week: number) => void;
  setWeekDateRange: (range: string) => void;
  advanceWeek: () => void;
  viewArchivedWeek: (week: number) => WeekData | undefined;
  startPlayoffs: () => void;
  updateGroupName: (oldName: string, newName: string) => void;
  getGroupNames: () => string[];
  getTeamById: (id: string) => Team | undefined;
  standingsData: StandingsGroup[];
  getSeriesScoreForTeam: (team: Team) => string | null;
}

const DPLContext = createContext<DPLContextType | undefined>(undefined);
const THEME_KEY = 'dpl_theme';

const SYSTEM_STANDINGS_DATA_ID = '__SYSTEM_STANDINGS_DATA__';

export function DPLProvider({ children }: { children: ReactNode }) {
  const { isCommissioner, login, logout } = useAuth();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [standingsData, setStandingsData] = useState<StandingsGroup[]>([]);

  useRealtimeSubscription();

  // Google Sheets data (primary source)
  const googleSheetData = useGoogleSheetData();

  // Supabase data (fallback/backup)
  const teamsQuery = useTeams();
  const matchupsQuery = useMatchups();
  const rankingsQuery = useRankings();
  const betsQuery = useBets();
  const promosQuery = usePromos();
  const weeklyLinesQuery = useWeeklyLines();
  const leyjEntriesQuery = useLeyjEntries();
  const appConfigQuery = useAppConfig();
  const weekArchiveQuery = useWeekArchive();

  const updateTeamMutation = useUpdateTeam();
  const addTeamMutation = useAddTeam();
  const deleteTeamMutation = useDeleteTeam();
  const updateMatchupMutation = useUpdateMatchup();
  const addMatchupMutation = useAddMatchup();
  const deleteMatchupMutation = useDeleteMatchup();
  const updateRankingMutation = useUpdateRanking();
  const reorderRankingsMutation = useReorderRankings();
  const updateBetMutation = useUpdateBet();
  const addBetMutation = useAddBet();
  const deleteBetMutation = useDeleteBet();
  const updatePromoMutation = useUpdatePromo();
  const addPromoMutation = useAddPromo();
  const deletePromoMutation = useDeletePromo();
  const updateWeeklyLineMutation = useUpdateWeeklyLine();
  const addWeeklyLineMutation = useAddWeeklyLine();
  const deleteWeeklyLineMutation = useDeleteWeeklyLine();
  const updateLeyjEntryMutation = useUpdateLeyjEntry();
  const addLeyjEntryMutation = useAddLeyjEntry();
  const deleteLeyjEntryMutation = useDeleteLeyjEntry();
  const updateAppConfigMutation = useUpdateAppConfig();
  const addWeekArchiveMutation = useAddWeekArchive();

  const isLoading = googleSheetData.isLoading || teamsQuery.isLoading || matchupsQuery.isLoading || rankingsQuery.isLoading ||
    betsQuery.isLoading || promosQuery.isLoading || weeklyLinesQuery.isLoading ||
    leyjEntriesQuery.isLoading || appConfigQuery.isLoading;

  // Only show error if both Google Sheets AND Supabase fail
  const error = (googleSheetData.error && teamsQuery.error) ? googleSheetData.error :
    betsQuery.error || promosQuery.error || weeklyLinesQuery.error ||
    leyjEntriesQuery.error || appConfigQuery.error;

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) as 'dark' | 'light' | null;
    const preferredTheme = savedTheme || 'dark';
    setTheme(preferredTheme);
    document.documentElement.classList.toggle('dark', preferredTheme === 'dark');
  }, []);

  // Load standings data from Supabase
  useEffect(() => {
    const loadStandingsData = async () => {
      try {
        const { data } = await supabase
          .from('promos')
          .select('description')
          .eq('id', SYSTEM_STANDINGS_DATA_ID)
          .single();

        if (data?.description) {
          setStandingsData(JSON.parse(data.description));
        }
      } catch (e) {
        console.log('No saved standings data found');
      }
    };
    loadStandingsData();

    // Subscribe to changes
    const channel = supabase
      .channel('standings-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'promos',
        filter: `id=eq.${SYSTEM_STANDINGS_DATA_ID}`,
      }, (payload) => {
        if (payload.new && 'description' in payload.new) {
          try {
            setStandingsData(JSON.parse(payload.new.description as string));
          } catch (e) {
            console.error('Failed to parse standings update');
          }
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  }, [theme]);

  // Prioritize Google Sheets data, fall back to Supabase
  const teams = googleSheetData.isSheetDataAvailable
    ? googleSheetData.teams
    : (teamsQuery.data || []);
  const matchups = googleSheetData.isSheetDataAvailable && googleSheetData.matchups.length > 0
    ? googleSheetData.matchups
    : (matchupsQuery.data || []);
  const rankings = googleSheetData.isSheetDataAvailable && googleSheetData.rankings.length > 0
    ? googleSheetData.rankings
    : (rankingsQuery.data || []);

  // These remain from Supabase (not in Google Sheet yet)
  const bets = betsQuery.data || [];
  const promos = promosQuery.data || [];
  const weeklyLines = weeklyLinesQuery.data || [];
  const leyjEntries = leyjEntriesQuery.data || [];

  // Config: prefer Google Sheet, fall back to Supabase
  const currentWeek = googleSheetData.isSheetDataAvailable
    ? googleSheetData.config.currentWeek
    : (appConfigQuery.data?.currentWeek || 1);
  const weekDateRange = googleSheetData.isSheetDataAvailable
    ? googleSheetData.config.weekDateRange
    : (appConfigQuery.data?.weekDateRange || 'January 5-12, 2026');
  const isPlayoffs = googleSheetData.isSheetDataAvailable
    ? googleSheetData.config.isPlayoffs
    : (appConfigQuery.data?.isPlayoffs || false);
  const groupNames = appConfigQuery.data?.groupNames || ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const weekArchive = useMemo(() => {
    const archive: Record<number, WeekData> = {};
    for (const entry of weekArchiveQuery.data || []) {
      archive[entry.week] = {
        matchups: entry.matchupsSnapshot as Matchup[],
        standings: entry.standingsSnapshot as WeekData['standings'],
        dateRange: entry.dateRange,
        isArchived: true,
      };
    }
    return archive;
  }, [weekArchiveQuery.data]);

  const getTeamById = useCallback((id: string) => teams.find(t => t.id === id), [teams]);
  const getGroupNames = useCallback(() => groupNames, [groupNames]);

  // Find series score for a team by matching names between DPLContext teams and standings data
  const getSeriesScoreForTeam = useCallback((team: Team): string | null => {
    const teamName = `${team.player1}/${team.player2}`.toLowerCase();
    const player1Lower = team.player1.toLowerCase();
    const player2Lower = team.player2.toLowerCase();

    for (const group of standingsData) {
      for (const standingsTeam of group.teams) {
        const standingsNameLower = standingsTeam.name.toLowerCase();
        // Try multiple matching strategies
        if (
          standingsNameLower === teamName ||
          standingsNameLower.includes(player1Lower) ||
          standingsNameLower.includes(player2Lower) ||
          teamName.includes(standingsNameLower)
        ) {
          return standingsTeam.seriesScore || null;
        }
      }
    }
    return null;
  }, [standingsData]);

  const updateTeam = useCallback((id: string, updates: Partial<Team>) =>
    updateTeamMutation.mutate({ id, updates }), [updateTeamMutation]);
  const addTeam = useCallback((team: Omit<Team, 'id'>) =>
    addTeamMutation.mutate(team), [addTeamMutation]);
  const deleteTeam = useCallback((id: string) =>
    deleteTeamMutation.mutate(id), [deleteTeamMutation]);

  const updateMatchup = useCallback((id: string, updates: Partial<Matchup>) =>
    updateMatchupMutation.mutate({ id, updates }), [updateMatchupMutation]);
  const addMatchup = useCallback((matchup: Omit<Matchup, 'id'>) =>
    addMatchupMutation.mutate(matchup), [addMatchupMutation]);
  const deleteMatchup = useCallback((id: string) =>
    deleteMatchupMutation.mutate(id), [deleteMatchupMutation]);

  const updateRanking = useCallback((teamId: string, updates: Partial<RankingEntry>) =>
    updateRankingMutation.mutate({ teamId, updates }), [updateRankingMutation]);
  const reorderRankings = useCallback((newRankings: RankingEntry[]) =>
    reorderRankingsMutation.mutate(newRankings), [reorderRankingsMutation]);

  const updateBet = useCallback((id: string, updates: Partial<Bet>) =>
    updateBetMutation.mutate({ id, updates }), [updateBetMutation]);
  const addBet = useCallback((bet: Omit<Bet, 'id'>) =>
    addBetMutation.mutate(bet), [addBetMutation]);
  const deleteBet = useCallback((id: string) =>
    deleteBetMutation.mutate(id), [deleteBetMutation]);

  const updatePromo = useCallback((id: string, updates: Partial<Promo>) =>
    updatePromoMutation.mutate({ id, updates }), [updatePromoMutation]);
  const addPromo = useCallback((promo: Omit<Promo, 'id'>) =>
    addPromoMutation.mutate(promo), [addPromoMutation]);
  const deletePromo = useCallback((id: string) =>
    deletePromoMutation.mutate(id), [deletePromoMutation]);

  const updateWeeklyLine = useCallback((id: string, updates: Partial<WeeklyLine>) =>
    updateWeeklyLineMutation.mutate({ id, updates }), [updateWeeklyLineMutation]);
  const addWeeklyLine = useCallback((line: Omit<WeeklyLine, 'id'>) =>
    addWeeklyLineMutation.mutate(line), [addWeeklyLineMutation]);
  const deleteWeeklyLine = useCallback((id: string) =>
    deleteWeeklyLineMutation.mutate(id), [deleteWeeklyLineMutation]);

  const updateLeyjEntry = useCallback((id: string, updates: Partial<LeyjEntry>) =>
    updateLeyjEntryMutation.mutate({ id, updates }), [updateLeyjEntryMutation]);
  const addLeyjEntry = useCallback((entry: Omit<LeyjEntry, 'id'>) =>
    addLeyjEntryMutation.mutate(entry), [addLeyjEntryMutation]);
  const deleteLeyjEntry = useCallback((id: string) =>
    deleteLeyjEntryMutation.mutate(id), [deleteLeyjEntryMutation]);

  const setCurrentWeek = useCallback((week: number) =>
    updateAppConfigMutation.mutate({ currentWeek: week }), [updateAppConfigMutation]);
  const setWeekDateRange = useCallback((range: string) =>
    updateAppConfigMutation.mutate({ weekDateRange: range }), [updateAppConfigMutation]);

  const advanceWeek = useCallback(() => {
    const currentWeekMatchups = matchups.filter(m => m.week === currentWeek);
    const currentStandings = teams.map(t => ({
      teamId: t.id, wins: t.wins, losses: t.losses, gamesWon: t.gamesWon, gamesLost: t.gamesLost,
    }));
    addWeekArchiveMutation.mutate({
      week: currentWeek, dateRange: weekDateRange,
      matchupsSnapshot: currentWeekMatchups, standingsSnapshot: currentStandings,
    });
    if (currentWeek >= 3) {
      updateAppConfigMutation.mutate({ isPlayoffs: true, currentWeek: 4 });
    } else {
      updateAppConfigMutation.mutate({ currentWeek: currentWeek + 1 });
    }
  }, [matchups, teams, currentWeek, weekDateRange, addWeekArchiveMutation, updateAppConfigMutation]);

  const viewArchivedWeek = useCallback((week: number): WeekData | undefined =>
    weekArchive[week], [weekArchive]);
  const startPlayoffs = useCallback(() =>
    updateAppConfigMutation.mutate({ isPlayoffs: true, currentWeek: 4 }), [updateAppConfigMutation]);

  const updateGroupName = useCallback(async (oldName: string, newName: string) => {
    const newGroupNames = groupNames.map(g => g === oldName ? newName : g);
    updateAppConfigMutation.mutate({ groupNames: newGroupNames });
    for (const team of teams.filter(t => t.group === oldName)) {
      await supabase.from('teams').update({ team_group: newName }).eq('id', team.id);
    }
    for (const matchup of matchups.filter(m => m.group === oldName)) {
      await supabase.from('matchups').update({ match_group: newName }).eq('id', matchup.id);
    }
  }, [groupNames, teams, matchups, updateAppConfigMutation]);

  const value = useMemo<DPLContextType>(() => ({
    isLoading, error: error as Error | null,
    teams, matchups, rankings, bets, promos, weeklyLines, leyjEntries,
    currentWeek, weekDateRange, weekArchive, isPlayoffs,
    theme, toggleTheme, isCommissioner, login, logout,
    updateTeam, addTeam, deleteTeam,
    updateMatchup, addMatchup, deleteMatchup,
    updateRanking, reorderRankings,
    updateBet, addBet, deleteBet,
    updatePromo, addPromo, deletePromo,
    updateWeeklyLine, addWeeklyLine, deleteWeeklyLine,
    updateLeyjEntry, addLeyjEntry, deleteLeyjEntry,
    setCurrentWeek, setWeekDateRange, advanceWeek, viewArchivedWeek, startPlayoffs,
    updateGroupName, getGroupNames, getTeamById,
    standingsData, getSeriesScoreForTeam,
  }), [
    isLoading, error, teams, matchups, rankings, bets, promos, weeklyLines, leyjEntries,
    currentWeek, weekDateRange, weekArchive, isPlayoffs, theme, toggleTheme,
    isCommissioner, login, logout, updateTeam, addTeam, deleteTeam,
    updateMatchup, addMatchup, deleteMatchup, updateRanking, reorderRankings,
    updateBet, addBet, deleteBet, updatePromo, addPromo, deletePromo,
    updateWeeklyLine, addWeeklyLine, deleteWeeklyLine,
    updateLeyjEntry, addLeyjEntry, deleteLeyjEntry,
    setCurrentWeek, setWeekDateRange, advanceWeek, viewArchivedWeek, startPlayoffs,
    updateGroupName, getGroupNames, getTeamById,
    standingsData, getSeriesScoreForTeam,
  ]);

  return <DPLContext.Provider value={value}>{children}</DPLContext.Provider>;
}

export function useDPL() {
  const context = useContext(DPLContext);
  if (context === undefined) {
    throw new Error('useDPL must be used within a DPLProvider');
  }
  return context;
}
