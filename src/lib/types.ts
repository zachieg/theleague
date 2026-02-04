export interface Team {
  id: string;
  player1: string;
  player2: string;
  odds: number;
  wins: number; // Series wins
  losses: number; // Series losses
  gamesWon: number; // Individual game wins
  gamesLost: number; // Individual game losses
  group?: string;
}

export interface Matchup {
  id: string;
  team1Id: string;
  team2Id: string;
  score1: number; // Series score (0-2)
  score2: number; // Series score (0-2)
  gamesWon1: number; // Individual game wins
  gamesWon2: number; // Individual game wins
  status: 'upcoming' | 'live' | 'final';
  date: string;
  time?: string;
  week: number;
  group?: string;
}

export interface RankingEntry {
  teamId: string;
  rank: number;
  previousRank: number;
  notes: string;
}

export interface Bet {
  id: string;
  bettor: string;
  description: string;
  odds: number;
  stake: number;
  payout: number;
  hit: 'yes' | 'no' | 'pending';
  collector?: string;
  week?: number;
}

export interface Promo {
  id: string;
  title: string;
  description: string;
  odds?: string;
  active: boolean;
}

export interface WeeklyLine {
  id: string;
  matchupId: string;
  team1Odds: number;
  team2Odds: number;
  spread?: number;
}

export interface LeyjEntry {
  id: string;
  week: number;
  winnerName: string;
  description: string;
  date: string;
}

export interface BracketMatchup {
  id: string;
  round: number;          // 1=R16, 2=QF, 3=SF, 4=Final
  position: number;       // Position within the round
  seed1: number | null;   // Seed number (1-16) or null for later rounds
  seed2: number | null;
  team1Name: string;      // Display name (editable by commissioner)
  team2Name: string;
  score1: number;         // 0-2 (best of 3)
  score2: number;
}

export type MovementIndicator = 'up' | 'down' | 'same';

export const getMovement = (current: number, previous: number): MovementIndicator => {
  if (current < previous) return 'up';
  if (current > previous) return 'down';
  return 'same';
};

export const formatOdds = (odds: number): string => {
  if (odds >= 0) return `+${odds}`;
  return odds.toString();
};

export const getTeamName = (team: Team): string => {
  return `${team.player1}/${team.player2}`;
};

export const formatSeriesScore = (score1: number, score2: number): string => {
  return `${score1}-${score2}`;
};
