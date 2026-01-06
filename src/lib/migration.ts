import { supabase } from '@/integrations/supabase/client';
import {
  initialTeams,
  initialMatchups,
  initialRankings,
  initialBets,
  initialPromos,
  initialWeeklyLines,
  initialLeyjEntries,
} from './data';

export async function migrateInitialData() {
  console.log('Starting DPL data migration to Supabase...');

  try {
    // Insert teams
    console.log('Migrating teams...');
    for (const team of initialTeams) {
      const { error } = await supabase.from('teams').upsert({
        id: team.id,
        player1: team.player1,
        player2: team.player2,
        odds: team.odds,
        wins: team.wins,
        losses: team.losses,
        games_won: team.gamesWon,
        games_lost: team.gamesLost,
        team_group: team.group,
      });
      if (error) console.error('Team error:', team.id, error.message);
    }
    console.log(`Migrated ${initialTeams.length} teams`);

    // Insert rankings
    console.log('Migrating rankings...');
    for (const ranking of initialRankings) {
      const { error } = await supabase.from('rankings').upsert({
        team_id: ranking.teamId,
        rank: ranking.rank,
        previous_rank: ranking.previousRank,
        notes: ranking.notes || '',
      });
      if (error) console.error('Ranking error:', ranking.teamId, error.message);
    }
    console.log(`Migrated ${initialRankings.length} rankings`);

    // Insert matchups
    console.log('Migrating matchups...');
    for (const matchup of initialMatchups) {
      const { error } = await supabase.from('matchups').upsert({
        id: matchup.id,
        team1_id: matchup.team1Id,
        team2_id: matchup.team2Id,
        score1: matchup.score1,
        score2: matchup.score2,
        games_won1: matchup.gamesWon1,
        games_won2: matchup.gamesWon2,
        status: matchup.status,
        match_date: matchup.date,
        match_time: matchup.time || null,
        week: matchup.week,
        match_group: matchup.group || null,
      });
      if (error) console.error('Matchup error:', matchup.id, error.message);
    }
    console.log(`Migrated ${initialMatchups.length} matchups`);

    // Insert bets
    console.log('Migrating bets...');
    for (const bet of initialBets) {
      const { error } = await supabase.from('bets').upsert({
        id: bet.id,
        bettor: bet.bettor,
        description: bet.description,
        odds: bet.odds,
        stake: bet.stake,
        payout: bet.payout,
        hit: bet.hit,
        collector: bet.collector || null,
        week: bet.week || null,
      });
      if (error) console.error('Bet error:', bet.id, error.message);
    }
    console.log(`Migrated ${initialBets.length} bets`);

    // Insert promos
    console.log('Migrating promos...');
    for (const promo of initialPromos) {
      const { error } = await supabase.from('promos').upsert({
        id: promo.id,
        title: promo.title,
        description: promo.description,
        odds: promo.odds || null,
        active: promo.active,
      });
      if (error) console.error('Promo error:', promo.id, error.message);
    }
    console.log(`Migrated ${initialPromos.length} promos`);

    // Insert weekly lines
    console.log('Migrating weekly lines...');
    for (const line of initialWeeklyLines) {
      const { error } = await supabase.from('weekly_lines').upsert({
        id: line.id,
        matchup_id: line.matchupId,
        team1_odds: line.team1Odds,
        team2_odds: line.team2Odds,
        spread: line.spread || null,
      });
      if (error) console.error('Weekly line error:', line.id, error.message);
    }
    console.log(`Migrated ${initialWeeklyLines.length} weekly lines`);

    // Insert LEYJ entries
    console.log('Migrating LEYJ entries...');
    for (const entry of initialLeyjEntries) {
      const { error } = await supabase.from('leyj_entries').upsert({
        id: entry.id,
        week: entry.week,
        winner_name: entry.winnerName,
        description: entry.description,
        entry_date: entry.date,
      });
      if (error) console.error('LEYJ error:', entry.id, error.message);
    }
    console.log(`Migrated ${initialLeyjEntries.length} LEYJ entries`);

    console.log('Migration complete!');
    return { success: true };
  } catch (error) {
    console.error('Migration failed:', error);
    return { success: false, error };
  }
}

// Helper to check if migration is needed
export async function checkMigrationStatus() {
  const { count, error } = await supabase
    .from('teams')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error('Error checking migration status:', error);
    return { needsMigration: true, error };
  }

  return { needsMigration: count === 0, count };
}
