import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys } from '@/lib/queryKeys';
import type { Team, Matchup, RankingEntry, Bet, Promo, WeeklyLine, LeyjEntry, BracketMatchup } from '@/lib/types';
import { toast } from 'sonner';

class SupabaseError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'SupabaseError';
  }
}

function handleSupabaseError(error: unknown): never {
  if (error && typeof error === 'object' && 'message' in error) {
    throw new SupabaseError(String(error.message), (error as { code?: string }).code);
  }
  throw new SupabaseError('An unknown error occurred');
}

// ============================================
// TYPE CONVERTERS (DB snake_case -> App camelCase)
// ============================================

function dbTeamToTeam(row: any): Team {
  return {
    id: row.id,
    player1: row.player1,
    player2: row.player2,
    odds: row.odds,
    wins: row.wins,
    losses: row.losses,
    gamesWon: row.games_won,
    gamesLost: row.games_lost,
    group: row.team_group,
  };
}

function teamToDbTeam(team: Partial<Team>): any {
  const result: any = {};
  if (team.id !== undefined) result.id = team.id;
  if (team.player1 !== undefined) result.player1 = team.player1;
  if (team.player2 !== undefined) result.player2 = team.player2;
  if (team.odds !== undefined) result.odds = team.odds;
  if (team.wins !== undefined) result.wins = team.wins;
  if (team.losses !== undefined) result.losses = team.losses;
  if (team.gamesWon !== undefined) result.games_won = team.gamesWon;
  if (team.gamesLost !== undefined) result.games_lost = team.gamesLost;
  if (team.group !== undefined) result.team_group = team.group;
  return result;
}

function dbMatchupToMatchup(row: any): Matchup {
  return {
    id: row.id,
    team1Id: row.team1_id,
    team2Id: row.team2_id,
    score1: row.score1,
    score2: row.score2,
    gamesWon1: row.games_won1,
    gamesWon2: row.games_won2,
    status: row.status,
    date: row.match_date,
    time: row.match_time,
    week: row.week,
    group: row.match_group,
  };
}

function matchupToDbMatchup(matchup: Partial<Matchup>): any {
  const result: any = {};
  if (matchup.id !== undefined) result.id = matchup.id;
  if (matchup.team1Id !== undefined) result.team1_id = matchup.team1Id;
  if (matchup.team2Id !== undefined) result.team2_id = matchup.team2Id;
  if (matchup.score1 !== undefined) result.score1 = matchup.score1;
  if (matchup.score2 !== undefined) result.score2 = matchup.score2;
  if (matchup.gamesWon1 !== undefined) result.games_won1 = matchup.gamesWon1;
  if (matchup.gamesWon2 !== undefined) result.games_won2 = matchup.gamesWon2;
  if (matchup.status !== undefined) result.status = matchup.status;
  if (matchup.date !== undefined) result.match_date = matchup.date;
  if (matchup.time !== undefined) result.match_time = matchup.time;
  if (matchup.week !== undefined) result.week = matchup.week;
  if (matchup.group !== undefined) result.match_group = matchup.group;
  return result;
}

function dbRankingToRanking(row: any): RankingEntry {
  return {
    teamId: row.team_id,
    rank: row.rank,
    previousRank: row.previous_rank,
    notes: row.notes || '',
  };
}

function dbBetToBet(row: any): Bet {
  return {
    id: row.id,
    bettor: row.bettor,
    description: row.description,
    odds: row.odds,
    stake: Number(row.stake),
    payout: Number(row.payout),
    hit: row.hit,
    collector: row.collector,
    week: row.week,
  };
}

function betToDbBet(bet: Partial<Bet>): any {
  const result: any = {};
  if (bet.id !== undefined) result.id = bet.id;
  if (bet.bettor !== undefined) result.bettor = bet.bettor;
  if (bet.description !== undefined) result.description = bet.description;
  if (bet.odds !== undefined) result.odds = bet.odds;
  if (bet.stake !== undefined) result.stake = bet.stake;
  if (bet.payout !== undefined) result.payout = bet.payout;
  if (bet.hit !== undefined) result.hit = bet.hit;
  if (bet.collector !== undefined) result.collector = bet.collector;
  if (bet.week !== undefined) result.week = bet.week;
  return result;
}

function dbPromoToPromo(row: any): Promo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    odds: row.odds,
    active: row.active,
  };
}

function dbWeeklyLineToWeeklyLine(row: any): WeeklyLine {
  return {
    id: row.id,
    matchupId: row.matchup_id,
    team1Odds: row.team1_odds,
    team2Odds: row.team2_odds,
    spread: row.spread,
  };
}

function weeklyLineToDbWeeklyLine(line: Partial<WeeklyLine>): any {
  const result: any = {};
  if (line.id !== undefined) result.id = line.id;
  if (line.matchupId !== undefined) result.matchup_id = line.matchupId;
  if (line.team1Odds !== undefined) result.team1_odds = line.team1Odds;
  if (line.team2Odds !== undefined) result.team2_odds = line.team2Odds;
  if (line.spread !== undefined) result.spread = line.spread;
  return result;
}

function dbLeyjToLeyj(row: any): LeyjEntry {
  return {
    id: row.id,
    week: row.week,
    winnerName: row.winner_name,
    description: row.description,
    date: row.entry_date,
  };
}

function leyjToDbLeyj(entry: Partial<LeyjEntry>): any {
  const result: any = {};
  if (entry.id !== undefined) result.id = entry.id;
  if (entry.week !== undefined) result.week = entry.week;
  if (entry.winnerName !== undefined) result.winner_name = entry.winnerName;
  if (entry.description !== undefined) result.description = entry.description;
  if (entry.date !== undefined) result.entry_date = entry.date;
  return result;
}

// ============================================
// TEAMS HOOKS
// ============================================

export function useTeams() {
  return useQuery({
    queryKey: queryKeys.teams.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .order('odds', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbTeamToTeam);
    },
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Team> }) => {
      const { data, error } = await supabase
        .from('teams')
        .update(teamToDbTeam(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbTeamToTeam(data);
    },
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.teams.all });
      const previousTeams = queryClient.getQueryData<Team[]>(queryKeys.teams.all);

      queryClient.setQueryData<Team[]>(queryKeys.teams.all, (old) =>
        old?.map(t => t.id === id ? { ...t, ...updates } : t)
      );

      return { previousTeams };
    },
    onError: (err, _variables, context) => {
      if (context?.previousTeams) {
        queryClient.setQueryData(queryKeys.teams.all, context.previousTeams);
      }
      toast.error('Failed to update team');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all });
    },
  });
}

export function useAddTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (team: Omit<Team, 'id'>) => {
      const newId = `${Date.now()}`;
      const { data, error } = await supabase
        .from('teams')
        .insert({ ...teamToDbTeam(team), id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);

      // Also create ranking entry
      const { data: rankings } = await supabase
        .from('rankings')
        .select('rank')
        .order('rank', { ascending: false })
        .limit(1);

      const maxRank = rankings?.[0]?.rank || 0;

      await supabase.from('rankings').insert({
        team_id: newId,
        rank: maxRank + 1,
        previous_rank: maxRank + 1,
        notes: '',
      });

      return dbTeamToTeam(data);
    },
    onSuccess: () => {
      toast.success('Team added');
    },
    onError: () => {
      toast.error('Failed to add team');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.rankings.all });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('teams').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSuccess: () => {
      toast.success('Team deleted');
    },
    onError: () => {
      toast.error('Failed to delete team');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.rankings.all });
    },
  });
}

// ============================================
// MATCHUPS HOOKS
// ============================================

export function useMatchups() {
  return useQuery({
    queryKey: queryKeys.matchups.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matchups')
        .select('*')
        .order('match_date', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbMatchupToMatchup);
    },
  });
}

export function useUpdateMatchup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Matchup> }) => {
      const { data, error } = await supabase
        .from('matchups')
        .update(matchupToDbMatchup(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbMatchupToMatchup(data);
    },
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.matchups.all });
      const previousMatchups = queryClient.getQueryData<Matchup[]>(queryKeys.matchups.all);

      queryClient.setQueryData<Matchup[]>(queryKeys.matchups.all, (old) =>
        old?.map(m => m.id === id ? { ...m, ...updates } : m)
      );

      return { previousMatchups };
    },
    onError: (err, _variables, context) => {
      if (context?.previousMatchups) {
        queryClient.setQueryData(queryKeys.matchups.all, context.previousMatchups);
      }
      toast.error('Failed to update matchup');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matchups.all });
    },
  });
}

export function useAddMatchup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (matchup: Omit<Matchup, 'id'>) => {
      const newId = `m${Date.now()}`;
      const { data, error } = await supabase
        .from('matchups')
        .insert({ ...matchupToDbMatchup(matchup), id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbMatchupToMatchup(data);
    },
    onSuccess: () => {
      toast.success('Matchup added');
    },
    onError: () => {
      toast.error('Failed to add matchup');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matchups.all });
    },
  });
}

export function useDeleteMatchup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Weekly lines will be deleted by cascade
      const { error } = await supabase.from('matchups').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSuccess: () => {
      toast.success('Matchup deleted');
    },
    onError: () => {
      toast.error('Failed to delete matchup');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matchups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyLines.all });
    },
  });
}

// ============================================
// RANKINGS HOOKS
// ============================================

export function useRankings() {
  return useQuery({
    queryKey: queryKeys.rankings.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rankings')
        .select('*')
        .order('rank', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbRankingToRanking);
    },
  });
}

export function useUpdateRanking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ teamId, updates }: { teamId: string; updates: Partial<RankingEntry> }) => {
      const dbUpdates: any = {};
      if (updates.rank !== undefined) dbUpdates.rank = updates.rank;
      if (updates.previousRank !== undefined) dbUpdates.previous_rank = updates.previousRank;
      if (updates.notes !== undefined) dbUpdates.notes = updates.notes;

      const { data, error } = await supabase
        .from('rankings')
        .update(dbUpdates)
        .eq('team_id', teamId)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbRankingToRanking(data);
    },
    onMutate: async ({ teamId, updates }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.rankings.all });
      const previousRankings = queryClient.getQueryData<RankingEntry[]>(queryKeys.rankings.all);

      queryClient.setQueryData<RankingEntry[]>(queryKeys.rankings.all, (old) =>
        old?.map(r => r.teamId === teamId ? { ...r, ...updates } : r)
      );

      return { previousRankings };
    },
    onError: (err, _variables, context) => {
      if (context?.previousRankings) {
        queryClient.setQueryData(queryKeys.rankings.all, context.previousRankings);
      }
      toast.error('Failed to update ranking');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rankings.all });
    },
  });
}

export function useReorderRankings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rankings: RankingEntry[]) => {
      const { error } = await supabase.rpc('reorder_rankings', {
        ranking_updates: rankings.map(r => ({
          teamId: r.teamId,
          rank: r.rank,
          previousRank: r.previousRank,
        })),
      });

      if (error) handleSupabaseError(error);
    },
    onMutate: async (newRankings) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.rankings.all });
      const previousRankings = queryClient.getQueryData<RankingEntry[]>(queryKeys.rankings.all);
      queryClient.setQueryData(queryKeys.rankings.all, newRankings);
      return { previousRankings };
    },
    onError: (err, _variables, context) => {
      if (context?.previousRankings) {
        queryClient.setQueryData(queryKeys.rankings.all, context.previousRankings);
      }
      toast.error('Failed to reorder rankings');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rankings.all });
    },
  });
}

// ============================================
// BETS HOOKS
// ============================================

export function useBets() {
  return useQuery({
    queryKey: queryKeys.bets.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .order('id', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbBetToBet);
    },
  });
}

export function useUpdateBet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Bet> }) => {
      const { data, error } = await supabase
        .from('bets')
        .update(betToDbBet(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbBetToBet(data);
    },
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.bets.all });
      const previousBets = queryClient.getQueryData<Bet[]>(queryKeys.bets.all);

      queryClient.setQueryData<Bet[]>(queryKeys.bets.all, (old) =>
        old?.map(b => b.id === id ? { ...b, ...updates } : b)
      );

      return { previousBets };
    },
    onError: (err, _variables, context) => {
      if (context?.previousBets) {
        queryClient.setQueryData(queryKeys.bets.all, context.previousBets);
      }
      toast.error('Failed to update bet');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bets.all });
    },
  });
}

export function useAddBet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bet: Omit<Bet, 'id'>) => {
      const newId = `b${Date.now()}`;
      const { data, error } = await supabase
        .from('bets')
        .insert({ ...betToDbBet(bet), id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbBetToBet(data);
    },
    onSuccess: () => {
      toast.success('Bet added');
    },
    onError: () => {
      toast.error('Failed to add bet');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bets.all });
    },
  });
}

export function useDeleteBet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('bets').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSuccess: () => {
      toast.success('Bet deleted');
    },
    onError: () => {
      toast.error('Failed to delete bet');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bets.all });
    },
  });
}

// ============================================
// PROMOS HOOKS
// ============================================

export function usePromos() {
  return useQuery({
    queryKey: queryKeys.promos.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('promos')
        .select('*')
        .order('id', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbPromoToPromo);
    },
  });
}

export function useUpdatePromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Promo> }) => {
      const { data, error } = await supabase
        .from('promos')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbPromoToPromo(data);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.promos.all });
    },
  });
}

export function useAddPromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (promo: Omit<Promo, 'id'>) => {
      const newId = `p${Date.now()}`;
      const { data, error } = await supabase
        .from('promos')
        .insert({ ...promo, id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbPromoToPromo(data);
    },
    onSuccess: () => {
      toast.success('Promo added');
    },
    onError: () => {
      toast.error('Failed to add promo');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.promos.all });
    },
  });
}

export function useDeletePromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('promos').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSuccess: () => {
      toast.success('Promo deleted');
    },
    onError: () => {
      toast.error('Failed to delete promo');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.promos.all });
    },
  });
}

// ============================================
// WEEKLY LINES HOOKS
// ============================================

export function useWeeklyLines() {
  return useQuery({
    queryKey: queryKeys.weeklyLines.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('weekly_lines')
        .select('*')
        .order('id', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbWeeklyLineToWeeklyLine);
    },
  });
}

export function useUpdateWeeklyLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<WeeklyLine> }) => {
      const { data, error } = await supabase
        .from('weekly_lines')
        .update(weeklyLineToDbWeeklyLine(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbWeeklyLineToWeeklyLine(data);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyLines.all });
    },
  });
}

export function useAddWeeklyLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (line: Omit<WeeklyLine, 'id'>) => {
      const newId = `wl${Date.now()}`;
      const { data, error } = await supabase
        .from('weekly_lines')
        .insert({ ...weeklyLineToDbWeeklyLine(line), id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbWeeklyLineToWeeklyLine(data);
    },
    onSuccess: () => {
      toast.success('Line added');
    },
    onError: () => {
      toast.error('Failed to add line');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyLines.all });
    },
  });
}

export function useDeleteWeeklyLine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('weekly_lines').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weeklyLines.all });
    },
  });
}

// ============================================
// LEYJ ENTRIES HOOKS
// ============================================

export function useLeyjEntries() {
  return useQuery({
    queryKey: queryKeys.leyjEntries.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leyj_entries')
        .select('*')
        .order('week', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbLeyjToLeyj);
    },
  });
}

export function useUpdateLeyjEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<LeyjEntry> }) => {
      const { data, error } = await supabase
        .from('leyj_entries')
        .update(leyjToDbLeyj(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbLeyjToLeyj(data);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leyjEntries.all });
    },
  });
}

export function useAddLeyjEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: Omit<LeyjEntry, 'id'>) => {
      const newId = `l${Date.now()}`;
      const { data, error } = await supabase
        .from('leyj_entries')
        .insert({ ...leyjToDbLeyj(entry), id: newId })
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbLeyjToLeyj(data);
    },
    onSuccess: () => {
      toast.success('LEYJ entry added');
    },
    onError: () => {
      toast.error('Failed to add LEYJ entry');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leyjEntries.all });
    },
  });
}

export function useDeleteLeyjEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('leyj_entries').delete().eq('id', id);
      if (error) handleSupabaseError(error);
    },
    onSuccess: () => {
      toast.success('LEYJ entry deleted');
    },
    onError: () => {
      toast.error('Failed to delete LEYJ entry');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leyjEntries.all });
    },
  });
}

// ============================================
// APP CONFIG HOOKS
// ============================================

interface AppConfig {
  currentWeek: number;
  weekDateRange: string;
  isPlayoffs: boolean;
  groupNames: string[];
}

export function useAppConfig() {
  return useQuery({
    queryKey: queryKeys.appConfig.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('app_config')
        .select('*')
        .eq('id', 'main')
        .single();

      if (error) handleSupabaseError(error);

      return {
        currentWeek: data.current_week,
        weekDateRange: data.week_date_range,
        isPlayoffs: data.is_playoffs,
        groupNames: data.group_names,
      } as AppConfig;
    },
  });
}

export function useUpdateAppConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<AppConfig>) => {
      const dbUpdates: any = {};
      if (updates.currentWeek !== undefined) dbUpdates.current_week = updates.currentWeek;
      if (updates.weekDateRange !== undefined) dbUpdates.week_date_range = updates.weekDateRange;
      if (updates.isPlayoffs !== undefined) dbUpdates.is_playoffs = updates.isPlayoffs;
      if (updates.groupNames !== undefined) dbUpdates.group_names = updates.groupNames;

      const { data, error } = await supabase
        .from('app_config')
        .update(dbUpdates)
        .eq('id', 'main')
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return data;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.appConfig.all });
    },
  });
}

// ============================================
// WEEK ARCHIVE HOOKS
// ============================================

export interface WeekArchiveEntry {
  week: number;
  dateRange: string;
  matchupsSnapshot: unknown;
  standingsSnapshot: unknown;
}

export function useWeekArchive() {
  return useQuery({
    queryKey: queryKeys.weekArchive.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('week_archive')
        .select('*')
        .order('week', { ascending: true });

      if (error) handleSupabaseError(error);

      return (data || []).map((row): WeekArchiveEntry => ({
        week: row.week,
        dateRange: row.date_range,
        matchupsSnapshot: row.matchups_snapshot,
        standingsSnapshot: row.standings_snapshot,
      }));
    },
  });
}

export function useAddWeekArchive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (archive: WeekArchiveEntry) => {
      const insertData = {
        week: archive.week,
        date_range: archive.dateRange,
        matchups_snapshot: archive.matchupsSnapshot,
        standings_snapshot: archive.standingsSnapshot,
      };
      const { data, error } = await supabase
        .from('week_archive')
        .upsert(insertData as any)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return data;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weekArchive.all });
    },
  });
}

// ============================================
// BRACKET MATCHUPS HOOKS
// ============================================

function dbBracketMatchupToBracketMatchup(row: any): BracketMatchup {
  return {
    id: row.id,
    round: row.round,
    position: row.position,
    seed1: row.seed1,
    seed2: row.seed2,
    team1Name: row.team1_name || '',
    team2Name: row.team2_name || '',
    score1: row.score1 || 0,
    score2: row.score2 || 0,
  };
}

function bracketMatchupToDbBracketMatchup(matchup: Partial<BracketMatchup>): any {
  const result: any = {};
  if (matchup.id !== undefined) result.id = matchup.id;
  if (matchup.round !== undefined) result.round = matchup.round;
  if (matchup.position !== undefined) result.position = matchup.position;
  if (matchup.seed1 !== undefined) result.seed1 = matchup.seed1;
  if (matchup.seed2 !== undefined) result.seed2 = matchup.seed2;
  if (matchup.team1Name !== undefined) result.team1_name = matchup.team1Name;
  if (matchup.team2Name !== undefined) result.team2_name = matchup.team2Name;
  if (matchup.score1 !== undefined) result.score1 = matchup.score1;
  if (matchup.score2 !== undefined) result.score2 = matchup.score2;
  return result;
}

export function useBracketMatchups() {
  return useQuery({
    queryKey: queryKeys.bracketMatchups.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bracket_matchups')
        .select('*')
        .order('round', { ascending: true })
        .order('position', { ascending: true });

      if (error) handleSupabaseError(error);
      return (data || []).map(dbBracketMatchupToBracketMatchup);
    },
  });
}

export function useUpdateBracketMatchup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<BracketMatchup> }) => {
      const { data, error } = await supabase
        .from('bracket_matchups')
        .update(bracketMatchupToDbBracketMatchup(updates))
        .eq('id', id)
        .select()
        .single();

      if (error) handleSupabaseError(error);
      return dbBracketMatchupToBracketMatchup(data);
    },
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.bracketMatchups.all });
      const previous = queryClient.getQueryData<BracketMatchup[]>(queryKeys.bracketMatchups.all);

      queryClient.setQueryData<BracketMatchup[]>(queryKeys.bracketMatchups.all, (old) =>
        old?.map(m => m.id === id ? { ...m, ...updates } : m)
      );

      return { previous };
    },
    onError: (_err, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.bracketMatchups.all, context.previous);
      }
      toast.error('Failed to update bracket');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bracketMatchups.all });
    },
  });
}
