import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys } from '@/lib/queryKeys';

export function useRealtimeSubscription() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('dpl-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        () => {
          console.log('[Realtime] teams changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.teams.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matchups' },
        () => {
          console.log('[Realtime] matchups changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.matchups.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rankings' },
        () => {
          console.log('[Realtime] rankings changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.rankings.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bets' },
        () => {
          console.log('[Realtime] bets changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.bets.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'promos' },
        () => {
          console.log('[Realtime] promos changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.promos.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'weekly_lines' },
        () => {
          console.log('[Realtime] weekly_lines changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.weeklyLines.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leyj_entries' },
        () => {
          console.log('[Realtime] leyj_entries changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.leyjEntries.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_config' },
        () => {
          console.log('[Realtime] app_config changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.appConfig.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'week_archive' },
        () => {
          console.log('[Realtime] week_archive changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.weekArchive.all });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bracket_matchups' },
        () => {
          console.log('[Realtime] bracket_matchups changed');
          queryClient.invalidateQueries({ queryKey: queryKeys.bracketMatchups.all });
        }
      )
      .subscribe((status) => {
        console.log('[Realtime] Subscription status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
