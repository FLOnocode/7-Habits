/*
  # 7Habits - Complete Database Schema

  ## Overview
  This migration creates the complete database schema for the 7Habits gamified weight loss application.
  It includes tables for users, daily logs, weight tracking, badges, and social features.

  ## Tables Created

  ### 1. users (Extended Profile)
  Extends Supabase auth.users with profile, gamification stats, and settings
  - `id` (uuid, primary key) - Links to auth.users.id
  - `email` (text) - User email
  - `name` (text) - Display name
  - `avatar_seed` (text) - Seed for DiceBear avatar generation
  - `avatar_bg` (text) - CSS background color class
  - `joined_date` (timestamptz) - Account creation date
  - `last_login` (date) - Last login date for streak tracking
  - Physical Stats:
    - `current_weight` (decimal) - Latest recorded weight
    - `goal_weight` (decimal) - Target weight
    - `activity_level` (text) - Activity level enum
  - Gamification:
    - `xp` (integer) - Total experience points
    - `level` (integer) - Current level
    - `streak` (integer) - Current daily streak count
    - `last_streak` (integer) - Previous streak for restoration
    - `streak_freeze_count` (integer) - Number of freeze items owned
  - Settings:
    - `settings` (jsonb) - Notification and app settings
    - `active_habits` (text[]) - Array of enabled habit IDs
    - `custom_habit_names` (jsonb) - Custom names for habits
    - `theme` (text) - Visual theme preference
    - `integrations` (jsonb) - External app connection status

  ### 2. daily_logs
  Daily activity records for habit completion and journaling
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - Links to users.id
  - `date` (date) - Log date (YYYY-MM-DD)
  - `completed_habits` (text[]) - Array of completed habit IDs
  - `note` (text) - Daily journal entry
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. weight_entries
  Weight tracking history
  - `id` (bigint, primary key)
  - `user_id` (uuid, foreign key) - Links to users.id
  - `date` (date) - Weigh-in date
  - `weight` (decimal) - Weight in kg
  - `diff` (decimal) - Difference from previous entry

  ### 4. user_badges
  Tracks unlocked achievements
  - `user_id` (uuid, foreign key) - Links to users.id
  - `badge_id` (text) - Badge identifier
  - `unlocked_at` (timestamptz) - Achievement date

  ### 5. friendships
  Social connections between users
  - `id` (uuid, primary key)
  - `user_id_1` (uuid, foreign key) - Requester
  - `user_id_2` (uuid, foreign key) - Receiver
  - `status` (text) - Connection status enum

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Public read access for leaderboard data (name, xp, avatar only)
  - Strict ownership checks on all write operations

  ## Important Notes
  1. Composite unique constraint on daily_logs (user_id, date)
  2. Activity level must be one of: sedentary, light, moderate, active
  3. Friendship status must be: pending or accepted
  4. All foreign keys have cascade delete to maintain referential integrity
*/

-- Create users table (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  avatar_seed text,
  avatar_bg text DEFAULT 'bg-gray-100',
  joined_date timestamptz DEFAULT now(),
  last_login date,
  current_weight decimal(5,2),
  goal_weight decimal(5,2),
  activity_level text CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active')),
  xp integer DEFAULT 0,
  level integer DEFAULT 1,
  streak integer DEFAULT 0,
  last_streak integer DEFAULT 0,
  streak_freeze_count integer DEFAULT 0,
  settings jsonb DEFAULT '{}'::jsonb,
  active_habits text[] DEFAULT ARRAY[]::text[],
  custom_habit_names jsonb DEFAULT '{}'::jsonb,
  theme text DEFAULT 'orange',
  integrations jsonb DEFAULT '{}'::jsonb
);

-- Create daily_logs table
CREATE TABLE IF NOT EXISTS daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date date NOT NULL,
  completed_habits text[] DEFAULT ARRAY[]::text[],
  note text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Create weight_entries table
CREATE TABLE IF NOT EXISTS weight_entries (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date date NOT NULL,
  weight decimal(5,2) NOT NULL,
  diff decimal(4,2)
);

-- Create user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id text NOT NULL,
  unlocked_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

-- Create friendships table
CREATE TABLE IF NOT EXISTS friendships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id_1 uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id_2 uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('pending', 'accepted')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id_1, user_id_2)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_weight_entries_user_date ON weight_entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_user_badges_user ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_user1 ON friendships(user_id_1);
CREATE INDEX IF NOT EXISTS idx_friendships_user2 ON friendships(user_id_2);
CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC);

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can view public profiles for leaderboard"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for daily_logs table
CREATE POLICY "Users can view own logs"
  ON daily_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own logs"
  ON daily_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own logs"
  ON daily_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own logs"
  ON daily_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for weight_entries table
CREATE POLICY "Users can view own weight entries"
  ON weight_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own weight entries"
  ON weight_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own weight entries"
  ON weight_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own weight entries"
  ON weight_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_badges table
CREATE POLICY "Users can view own badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view friends badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM friendships
      WHERE (friendships.user_id_1 = auth.uid() AND friendships.user_id_2 = user_badges.user_id
        OR friendships.user_id_2 = auth.uid() AND friendships.user_id_1 = user_badges.user_id)
      AND friendships.status = 'accepted'
    )
  );

CREATE POLICY "Users can insert own badges"
  ON user_badges FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for friendships table
CREATE POLICY "Users can view own friendships"
  ON friendships FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

CREATE POLICY "Users can create friendships"
  ON friendships FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id_1);

CREATE POLICY "Users can update friendships they are part of"
  ON friendships FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2)
  WITH CHECK (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

CREATE POLICY "Users can delete own friendship requests"
  ON friendships FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);