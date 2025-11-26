/*
  # Fix RLS Performance Issues and Security Warnings

  ## Changes
  1. Drop and recreate all RLS policies with optimized auth.uid() calls
  2. Merge multiple permissive policies into single policies using OR conditions
  3. Remove unused index on users.xp (leaderboard can use table scan for small datasets)

  ## Performance Improvements
  - Replace `auth.uid()` with `(select auth.uid())` to prevent re-evaluation per row
  - This caches the user ID for the entire query instead of calling it for each row

  ## Security
  - Maintains all existing access controls
  - Improves query performance at scale
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can view public profiles for leaderboard" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

DROP POLICY IF EXISTS "Users can view own logs" ON daily_logs;
DROP POLICY IF EXISTS "Users can insert own logs" ON daily_logs;
DROP POLICY IF EXISTS "Users can update own logs" ON daily_logs;
DROP POLICY IF EXISTS "Users can delete own logs" ON daily_logs;

DROP POLICY IF EXISTS "Users can view own weight entries" ON weight_entries;
DROP POLICY IF EXISTS "Users can insert own weight entries" ON weight_entries;
DROP POLICY IF EXISTS "Users can update own weight entries" ON weight_entries;
DROP POLICY IF EXISTS "Users can delete own weight entries" ON weight_entries;

DROP POLICY IF EXISTS "Users can view own badges" ON user_badges;
DROP POLICY IF EXISTS "Users can view friends badges" ON user_badges;
DROP POLICY IF EXISTS "Users can insert own badges" ON user_badges;

DROP POLICY IF EXISTS "Users can view own friendships" ON friendships;
DROP POLICY IF EXISTS "Users can create friendships" ON friendships;
DROP POLICY IF EXISTS "Users can update friendships they are part of" ON friendships;
DROP POLICY IF EXISTS "Users can delete own friendship requests" ON friendships;

-- Recreate optimized policies for users table
-- Merge the two SELECT policies into one with OR condition
CREATE POLICY "Users can view profiles"
  ON users FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- Recreate optimized policies for daily_logs table
CREATE POLICY "Users can view own logs"
  ON daily_logs FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own logs"
  ON daily_logs FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own logs"
  ON daily_logs FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own logs"
  ON daily_logs FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Recreate optimized policies for weight_entries table
CREATE POLICY "Users can view own weight entries"
  ON weight_entries FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own weight entries"
  ON weight_entries FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own weight entries"
  ON weight_entries FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own weight entries"
  ON weight_entries FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Recreate optimized policies for user_badges table
-- Merge the two SELECT policies into one with OR condition
CREATE POLICY "Users can view badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM friendships
      WHERE (friendships.user_id_1 = (select auth.uid()) AND friendships.user_id_2 = user_badges.user_id
        OR friendships.user_id_2 = (select auth.uid()) AND friendships.user_id_1 = user_badges.user_id)
      AND friendships.status = 'accepted'
    )
  );

CREATE POLICY "Users can insert own badges"
  ON user_badges FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- Recreate optimized policies for friendships table
CREATE POLICY "Users can view own friendships"
  ON friendships FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id_1 OR (select auth.uid()) = user_id_2);

CREATE POLICY "Users can create friendships"
  ON friendships FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id_1);

CREATE POLICY "Users can update friendships they are part of"
  ON friendships FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id_1 OR (select auth.uid()) = user_id_2)
  WITH CHECK ((select auth.uid()) = user_id_1 OR (select auth.uid()) = user_id_2);

CREATE POLICY "Users can delete own friendship requests"
  ON friendships FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id_1 OR (select auth.uid()) = user_id_2);

-- Remove unused index
DROP INDEX IF EXISTS idx_users_xp;