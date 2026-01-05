import { Team, Matchup, RankingEntry, Bet, Promo, WeeklyLine, LeyjEntry } from './types';

export const initialTeams: Team[] = [
  { id: '1', player1: 'Pat', player2: 'Dame', odds: -110, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'A' },
  { id: '2', player1: 'Gutty', player2: 'Myles', odds: 190, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'E' },
  { id: '3', player1: 'Lick', player2: 'JC', odds: 200, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'F' },
  { id: '4', player1: 'Ross', player2: 'Trox', odds: 240, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'B' },
  { id: '5', player1: 'Slater', player2: 'Shannon', odds: 250, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'C' },
  { id: '6', player1: 'David', player2: 'Zach', odds: 260, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'G' },
  { id: '7', player1: 'Will', player2: 'MRob', odds: 350, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'H' },
  { id: '8', player1: 'Sam', player2: 'Zoller', odds: 400, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'D' },
  { id: '9', player1: 'Stadt', player2: 'Max', odds: 450, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'H' },
  { id: '10', player1: 'Keim', player2: 'Muriel', odds: 450, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'B' },
  { id: '11', player1: 'Berman', player2: 'Lesinski', odds: 500, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'G' },
  { id: '12', player1: 'Owen', player2: 'Cooper', odds: 500, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'D' },
  { id: '13', player1: 'Berk', player2: 'Chuck', odds: 550, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'A' },
  { id: '14', player1: 'Julien', player2: 'Pantoja', odds: 750, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'A' },
  { id: '15', player1: 'Stevo', player2: 'Saif', odds: 750, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'H' },
  { id: '16', player1: 'Thomas', player2: 'Andres', odds: 800, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'B' },
  { id: '17', player1: 'Leo', player2: 'Toby', odds: 850, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'E' },
  { id: '18', player1: 'Jake', player2: 'Hoag', odds: 850, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'C' },
  { id: '19', player1: 'Chaddha', player2: 'Joel', odds: 850, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'F' },
  { id: '20', player1: 'Zoia', player2: 'Pel', odds: 850, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'G' },
  { id: '21', player1: 'Caden', player2: 'Ryan', odds: 900, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'C' },
  { id: '22', player1: 'Omer', player2: 'Yigit', odds: 950, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'E' },
  { id: '23', player1: 'Saahil', player2: 'Titty', odds: 1000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'E' },
  { id: '24', player1: 'Miguel', player2: 'Kishan', odds: 1000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'G' },
  { id: '25', player1: 'Jared', player2: 'Misha', odds: 1000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'F' },
  { id: '26', player1: 'Harrison', player2: 'Isaac', odds: 1000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'B' },
  { id: '27', player1: 'AK', player2: 'Ellis', odds: 1000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'C' },
  { id: '28', player1: 'Jaisal', player2: 'Nico', odds: 1500, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'A' },
  { id: '29', player1: 'Beckett', player2: 'Sean', odds: 2000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'H' },
  { id: '30', player1: 'Adi', player2: 'Bena', odds: 2000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'F' },
  { id: '31', player1: 'Trussler', player2: 'Bola', odds: 2000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'D' },
  { id: '32', player1: 'Cem', player2: 'Joe', odds: 10000, wins: 0, losses: 0, gamesWon: 0, gamesLost: 0, group: 'D' },
];

export const initialRankings: RankingEntry[] = [
  { teamId: '1', rank: 1, previousRank: 1, notes: 'Chiefs ah' },
  { teamId: '4', rank: 2, previousRank: 2, notes: 'Over/Under 2.5 SPG (shits per game)' },
  { teamId: '2', rank: 3, previousRank: 3, notes: 'Stephen A. Smiths' },
  { teamId: '3', rank: 4, previousRank: 4, notes: 'Poker nightmare matchup' },
  { teamId: '5', rank: 5, previousRank: 5, notes: 'Holy TShan player arc' },
  { teamId: '6', rank: 6, previousRank: 6, notes: 'Sleeper pick of the tournament' },
  { teamId: '7', rank: 7, previousRank: 7, notes: 'MRob cooking' },
  { teamId: '8', rank: 8, previousRank: 8, notes: 'Sam brings the juice' },
  { teamId: '9', rank: 9, previousRank: 10, notes: 'Max City' },
  { teamId: '10', rank: 10, previousRank: 9, notes: 'Keim time' },
  { teamId: '11', rank: 11, previousRank: 11, notes: 'Dark horse energy' },
  { teamId: '12', rank: 12, previousRank: 12, notes: 'Cooper stocks rising' },
  { teamId: '13', rank: 13, previousRank: 13, notes: 'Berk szn' },
  { teamId: '14', rank: 14, previousRank: 14, notes: 'Pantoja heating up' },
  { teamId: '15', rank: 15, previousRank: 15, notes: 'Stevo mode activated' },
  { teamId: '16', rank: 16, previousRank: 16, notes: 'Thomas and Andres connection' },
  { teamId: '17', rank: 17, previousRank: 17, notes: 'Toby szn coming' },
  { teamId: '18', rank: 18, previousRank: 18, notes: 'Hoag in the building' },
  { teamId: '19', rank: 19, previousRank: 19, notes: 'Joel on patrol' },
  { teamId: '20', rank: 20, previousRank: 20, notes: 'Zoia and Pel vibes' },
  { teamId: '21', rank: 21, previousRank: 21, notes: 'Caden and Ryan grinding' },
  { teamId: '22', rank: 22, previousRank: 22, notes: 'Yigit looking hungry' },
  { teamId: '23', rank: 23, previousRank: 23, notes: 'Titty the bookmaker' },
  { teamId: '24', rank: 24, previousRank: 24, notes: 'Miguel with the plays' },
  { teamId: '25', rank: 25, previousRank: 25, notes: 'Misha madness' },
  { teamId: '26', rank: 26, previousRank: 26, notes: 'Harrison and Isaac locked in' },
  { teamId: '27', rank: 27, previousRank: 27, notes: 'AK with the range' },
  { teamId: '28', rank: 28, previousRank: 28, notes: 'Nico rookie energy' },
  { teamId: '29', rank: 29, previousRank: 29, notes: 'Beckett and Sean chemistry' },
  { teamId: '30', rank: 30, previousRank: 30, notes: 'Adi cooking' },
  { teamId: '31', rank: 31, previousRank: 31, notes: 'Trussler and Bola underrated' },
  { teamId: '32', rank: 32, previousRank: 32, notes: 'Cem and Joe just vibing' },
];

export const initialMatchups: Matchup[] = [
  // Week 1 Group Stage - Series scores (best of 3)
  { id: 'm1', team1Id: '14', team2Id: '13', score1: 2, score2: 1, gamesWon1: 2, gamesWon2: 1, status: 'final', date: '2026-01-06', week: 1, group: 'A' },
  { id: 'm2', team1Id: '1', team2Id: '28', score1: 2, score2: 0, gamesWon1: 2, gamesWon2: 0, status: 'final', date: '2026-01-06', week: 1, group: 'A' },
  { id: 'm3', team1Id: '4', team2Id: '16', score1: 2, score2: 0, gamesWon1: 2, gamesWon2: 0, status: 'final', date: '2026-01-06', week: 1, group: 'B' },
  { id: 'm4', team1Id: '10', team2Id: '26', score1: 0, score2: 0, gamesWon1: 0, gamesWon2: 0, status: 'upcoming', date: '2026-01-07', time: '7:00 PM', week: 1, group: 'B' },
  { id: 'm5', team1Id: '27', team2Id: '5', score1: 0, score2: 2, gamesWon1: 0, gamesWon2: 2, status: 'final', date: '2026-01-06', week: 1, group: 'C' },
  { id: 'm6', team1Id: '21', team2Id: '18', score1: 0, score2: 0, gamesWon1: 0, gamesWon2: 0, status: 'upcoming', date: '2026-01-08', time: '8:00 PM', week: 1, group: 'C' },
  { id: 'm7', team1Id: '12', team2Id: '31', score1: 2, score2: 0, gamesWon1: 2, gamesWon2: 0, status: 'final', date: '2026-01-06', week: 1, group: 'D' },
  { id: 'm8', team1Id: '32', team2Id: '8', score1: 0, score2: 1, gamesWon1: 0, gamesWon2: 1, status: 'live', date: '2026-01-05', time: '9:00 PM', week: 1, group: 'D' },
];

export const initialBets: Bet[] = [
  { id: 'b1', bettor: 'Jake', description: 'Pat/Dame to win championship', odds: -110, stake: 50, payout: 95.45, hit: 'pending' },
  { id: 'b2', bettor: 'Owen', description: 'Ross/Trox first round exit', odds: 400, stake: 20, payout: 100, hit: 'pending' },
  { id: 'b3', bettor: 'Sam', description: 'Gutty/Myles over 2.5 wins group stage', odds: -150, stake: 30, payout: 50, hit: 'pending' },
  { id: 'b4', bettor: 'Stevo', description: 'Cem/Joe to score 10+ in any game', odds: 500, stake: 10, payout: 60, hit: 'pending' },
  { id: 'b5', bettor: 'Leo', description: 'David/Zach group winner', odds: 200, stake: 25, payout: 75, hit: 'pending' },
];

export const initialPromos: Promo[] = [
  { id: 'p1', title: 'Welcome to the League', description: 'First bet matched up to $25', active: true },
  { id: 'p2', title: 'Naked Lap Promo', description: 'Win 5x your stake if someone does a naked lap', odds: '+500', active: true },
  { id: 'p3', title: 'Parlay Boost', description: '10% boost on 3+ leg parlays', active: true },
  { id: 'p4', title: 'Upset Special', description: '2x payout on 5+ seed beating a 1-2 seed', active: false },
];

export const initialWeeklyLines: WeeklyLine[] = [
  { id: 'wl1', matchupId: 'm4', team1Odds: -120, team2Odds: 100 },
  { id: 'wl2', matchupId: 'm6', team1Odds: 150, team2Odds: -180 },
  { id: 'wl3', matchupId: 'm8', team1Odds: 1000, team2Odds: -2000 },
];

export const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const currentWeek = 1;

export const initialLeyjEntries: LeyjEntry[] = [
  {
    id: 'l1',
    week: 1,
    winnerName: 'TBD',
    description: 'The first LEYJ of the Week will be announced after Week 1 games conclude. Check back for the inaugural winner of the 2026 season!',
    date: '2026-01-12',
  },
];
