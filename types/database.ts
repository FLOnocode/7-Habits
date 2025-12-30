export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_seed: string | null;
          avatar_bg: string;
          joined_date: string;
          last_login: string | null;
          current_weight: number | null;
          goal_weight: number | null;
          activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | null;
          xp: number;
          level: number;
          streak: number;
          last_streak: number;
          streak_freeze_count: number;
          settings: Json;
          active_habits: string[];
          custom_habit_names: Json;
          theme: string;
          integrations: Json;
          referral_code: string | null;
          referred_by: string | null;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          avatar_seed?: string | null;
          avatar_bg?: string;
          joined_date?: string;
          last_login?: string | null;
          current_weight?: number | null;
          goal_weight?: number | null;
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | null;
          xp?: number;
          level?: number;
          streak?: number;
          last_streak?: number;
          streak_freeze_count?: number;
          settings?: Json;
          active_habits?: string[];
          custom_habit_names?: Json;
          theme?: string;
          integrations?: Json;
          referral_code?: string | null;
          referred_by?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar_seed?: string | null;
          avatar_bg?: string;
          joined_date?: string;
          last_login?: string | null;
          current_weight?: number | null;
          goal_weight?: number | null;
          activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | null;
          xp?: number;
          level?: number;
          streak?: number;
          last_streak?: number;
          streak_freeze_count?: number;
          settings?: Json;
          active_habits?: string[];
          custom_habit_names?: Json;
          theme?: string;
          integrations?: Json;
          referral_code?: string | null;
          referred_by?: string | null;
        };
      };
      daily_logs: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          completed_habits: string[];
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          completed_habits?: string[];
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          completed_habits?: string[];
          note?: string | null;
          created_at?: string;
        };
      };
      weight_entries: {
        Row: {
          id: number;
          user_id: string;
          date: string;
          weight: number;
          diff: number | null;
        };
        Insert: {
          user_id: string;
          date: string;
          weight: number;
          diff?: number | null;
        };
        Update: {
          id?: number;
          user_id?: string;
          date?: string;
          weight?: number;
          diff?: number | null;
        };
      };
      user_badges: {
        Row: {
          user_id: string;
          badge_id: string;
          unlocked_at: string;
        };
        Insert: {
          user_id: string;
          badge_id: string;
          unlocked_at?: string;
        };
        Update: {
          user_id?: string;
          badge_id?: string;
          unlocked_at?: string;
        };
      };
      friendships: {
        Row: {
          id: string;
          user_id_1: string;
          user_id_2: string;
          status: 'pending' | 'accepted';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id_1: string;
          user_id_2: string;
          status: 'pending' | 'accepted';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id_1?: string;
          user_id_2?: string;
          status?: 'pending' | 'accepted';
          created_at?: string;
        };
      };
    };
  };
}
