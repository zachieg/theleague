export interface Database {
  public: {
    Tables: {
      app_config: {
        Row: {
          id: string;
          current_week: number;
          week_date_range: string;
          is_playoffs: boolean;
          group_names: string[];
          commissioner_password_hash: string;
        };
        Insert: {
          id?: string;
          current_week?: number;
          week_date_range?: string;
          is_playoffs?: boolean;
          group_names?: string[];
          commissioner_password_hash: string;
        };
        Update: {
          id?: string;
          current_week?: number;
          week_date_range?: string;
          is_playoffs?: boolean;
          group_names?: string[];
          commissioner_password_hash?: string;
        };
      };
      teams: {
        Row: {
          id: string;
          player1: string;
          player2: string;
          odds: number;
          wins: number;
          losses: number;
          games_won: number;
          games_lost: number;
          team_group: string | null;
        };
        Insert: {
          id: string;
          player1: string;
          player2: string;
          odds?: number;
          wins?: number;
          losses?: number;
          games_won?: number;
          games_lost?: number;
          team_group?: string | null;
        };
        Update: {
          id?: string;
          player1?: string;
          player2?: string;
          odds?: number;
          wins?: number;
          losses?: number;
          games_won?: number;
          games_lost?: number;
          team_group?: string | null;
        };
      };
      matchups: {
        Row: {
          id: string;
          team1_id: string;
          team2_id: string;
          score1: number;
          score2: number;
          games_won1: number;
          games_won2: number;
          status: 'upcoming' | 'live' | 'final';
          match_date: string;
          match_time: string | null;
          week: number;
          match_group: string | null;
        };
        Insert: {
          id: string;
          team1_id: string;
          team2_id: string;
          score1?: number;
          score2?: number;
          games_won1?: number;
          games_won2?: number;
          status?: 'upcoming' | 'live' | 'final';
          match_date: string;
          match_time?: string | null;
          week?: number;
          match_group?: string | null;
        };
        Update: {
          id?: string;
          team1_id?: string;
          team2_id?: string;
          score1?: number;
          score2?: number;
          games_won1?: number;
          games_won2?: number;
          status?: 'upcoming' | 'live' | 'final';
          match_date?: string;
          match_time?: string | null;
          week?: number;
          match_group?: string | null;
        };
      };
      rankings: {
        Row: {
          team_id: string;
          rank: number;
          previous_rank: number;
          notes: string;
        };
        Insert: {
          team_id: string;
          rank: number;
          previous_rank: number;
          notes?: string;
        };
        Update: {
          team_id?: string;
          rank?: number;
          previous_rank?: number;
          notes?: string;
        };
      };
      bets: {
        Row: {
          id: string;
          bettor: string;
          description: string;
          odds: number;
          stake: number;
          payout: number;
          hit: 'yes' | 'no' | 'pending';
          collector: string | null;
          week: number | null;
        };
        Insert: {
          id: string;
          bettor: string;
          description: string;
          odds: number;
          stake: number;
          payout: number;
          hit?: 'yes' | 'no' | 'pending';
          collector?: string | null;
          week?: number | null;
        };
        Update: {
          id?: string;
          bettor?: string;
          description?: string;
          odds?: number;
          stake?: number;
          payout?: number;
          hit?: 'yes' | 'no' | 'pending';
          collector?: string | null;
          week?: number | null;
        };
      };
      promos: {
        Row: {
          id: string;
          title: string;
          description: string;
          odds: string | null;
          active: boolean;
        };
        Insert: {
          id: string;
          title: string;
          description: string;
          odds?: string | null;
          active?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          odds?: string | null;
          active?: boolean;
        };
      };
      weekly_lines: {
        Row: {
          id: string;
          matchup_id: string;
          team1_odds: number;
          team2_odds: number;
          spread: number | null;
        };
        Insert: {
          id: string;
          matchup_id: string;
          team1_odds: number;
          team2_odds: number;
          spread?: number | null;
        };
        Update: {
          id?: string;
          matchup_id?: string;
          team1_odds?: number;
          team2_odds?: number;
          spread?: number | null;
        };
      };
      leyj_entries: {
        Row: {
          id: string;
          week: number;
          winner_name: string;
          description: string;
          entry_date: string;
        };
        Insert: {
          id: string;
          week: number;
          winner_name: string;
          description: string;
          entry_date: string;
        };
        Update: {
          id?: string;
          week?: number;
          winner_name?: string;
          description?: string;
          entry_date?: string;
        };
      };
      week_archive: {
        Row: {
          week: number;
          date_range: string;
          matchups_snapshot: unknown;
          standings_snapshot: unknown;
        };
        Insert: {
          week: number;
          date_range: string;
          matchups_snapshot: unknown;
          standings_snapshot: unknown;
        };
        Update: {
          week?: number;
          date_range?: string;
          matchups_snapshot?: unknown;
          standings_snapshot?: unknown;
        };
      };
    };
    Functions: {
      verify_commissioner_password: {
        Args: { input_password: string };
        Returns: boolean;
      };
      reorder_rankings: {
        Args: { ranking_updates: unknown };
        Returns: void;
      };
    };
  };
}
