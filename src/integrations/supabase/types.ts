export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_config: {
        Row: {
          commissioner_password_hash: string
          current_week: number | null
          group_names: string[] | null
          id: string
          is_playoffs: boolean | null
          week_date_range: string | null
        }
        Insert: {
          commissioner_password_hash: string
          current_week?: number | null
          group_names?: string[] | null
          id?: string
          is_playoffs?: boolean | null
          week_date_range?: string | null
        }
        Update: {
          commissioner_password_hash?: string
          current_week?: number | null
          group_names?: string[] | null
          id?: string
          is_playoffs?: boolean | null
          week_date_range?: string | null
        }
        Relationships: []
      }
      bets: {
        Row: {
          bettor: string
          collector: string | null
          description: string
          hit: string | null
          id: string
          odds: number
          payout: number
          stake: number
          week: number | null
        }
        Insert: {
          bettor: string
          collector?: string | null
          description: string
          hit?: string | null
          id: string
          odds: number
          payout: number
          stake: number
          week?: number | null
        }
        Update: {
          bettor?: string
          collector?: string | null
          description?: string
          hit?: string | null
          id?: string
          odds?: number
          payout?: number
          stake?: number
          week?: number | null
        }
        Relationships: []
      }
      leyj_entries: {
        Row: {
          description: string
          entry_date: string
          id: string
          week: number
          winner_name: string
        }
        Insert: {
          description: string
          entry_date: string
          id: string
          week: number
          winner_name: string
        }
        Update: {
          description?: string
          entry_date?: string
          id?: string
          week?: number
          winner_name?: string
        }
        Relationships: []
      }
      matchups: {
        Row: {
          games_won1: number | null
          games_won2: number | null
          id: string
          match_date: string
          match_group: string | null
          match_time: string | null
          score1: number | null
          score2: number | null
          status: string | null
          team1_id: string | null
          team2_id: string | null
          week: number | null
        }
        Insert: {
          games_won1?: number | null
          games_won2?: number | null
          id: string
          match_date: string
          match_group?: string | null
          match_time?: string | null
          score1?: number | null
          score2?: number | null
          status?: string | null
          team1_id?: string | null
          team2_id?: string | null
          week?: number | null
        }
        Update: {
          games_won1?: number | null
          games_won2?: number | null
          id?: string
          match_date?: string
          match_group?: string | null
          match_time?: string | null
          score1?: number | null
          score2?: number | null
          status?: string | null
          team1_id?: string | null
          team2_id?: string | null
          week?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matchups_team1_id_fkey"
            columns: ["team1_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matchups_team2_id_fkey"
            columns: ["team2_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      promos: {
        Row: {
          active: boolean | null
          description: string
          id: string
          odds: string | null
          title: string
        }
        Insert: {
          active?: boolean | null
          description: string
          id: string
          odds?: string | null
          title: string
        }
        Update: {
          active?: boolean | null
          description?: string
          id?: string
          odds?: string | null
          title?: string
        }
        Relationships: []
      }
      rankings: {
        Row: {
          notes: string | null
          previous_rank: number
          rank: number
          team_id: string
        }
        Insert: {
          notes?: string | null
          previous_rank: number
          rank: number
          team_id: string
        }
        Update: {
          notes?: string | null
          previous_rank?: number
          rank?: number
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rankings_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: true
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          games_lost: number | null
          games_won: number | null
          id: string
          losses: number | null
          odds: number | null
          player1: string
          player2: string
          team_group: string | null
          wins: number | null
        }
        Insert: {
          games_lost?: number | null
          games_won?: number | null
          id: string
          losses?: number | null
          odds?: number | null
          player1: string
          player2: string
          team_group?: string | null
          wins?: number | null
        }
        Update: {
          games_lost?: number | null
          games_won?: number | null
          id?: string
          losses?: number | null
          odds?: number | null
          player1?: string
          player2?: string
          team_group?: string | null
          wins?: number | null
        }
        Relationships: []
      }
      week_archive: {
        Row: {
          date_range: string
          matchups_snapshot: Json
          standings_snapshot: Json
          week: number
        }
        Insert: {
          date_range: string
          matchups_snapshot: Json
          standings_snapshot: Json
          week: number
        }
        Update: {
          date_range?: string
          matchups_snapshot?: Json
          standings_snapshot?: Json
          week?: number
        }
        Relationships: []
      }
      weekly_lines: {
        Row: {
          id: string
          matchup_id: string | null
          spread: number | null
          team1_odds: number
          team2_odds: number
        }
        Insert: {
          id: string
          matchup_id?: string | null
          spread?: number | null
          team1_odds: number
          team2_odds: number
        }
        Update: {
          id?: string
          matchup_id?: string | null
          spread?: number | null
          team1_odds?: number
          team2_odds?: number
        }
        Relationships: [
          {
            foreignKeyName: "weekly_lines_matchup_id_fkey"
            columns: ["matchup_id"]
            isOneToOne: false
            referencedRelation: "matchups"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      reorder_rankings: { Args: { ranking_updates: Json }; Returns: undefined }
      verify_commissioner_password: {
        Args: { input_password: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
