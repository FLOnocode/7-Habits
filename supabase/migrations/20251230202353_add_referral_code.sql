/*
  # Add referral code to users

  1. Changes
    - Add `referral_code` column to `users` table
      - Type: text, unique, nullable
      - Users can choose their own personalized referral code
      - Validation: 3-20 characters, alphanumeric only (enforced at app level)
    
  2. Security
    - Add policy for users to update their own referral code
    - Users can read referral codes to check availability
*/

-- Add referral_code column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'referral_code'
  ) THEN
    ALTER TABLE users ADD COLUMN referral_code text UNIQUE;
    CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
  END IF;
END $$;

-- Add policy for users to update their own referral code
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'Users can update own referral code'
  ) THEN
    CREATE POLICY "Users can update own referral code"
      ON users FOR UPDATE
      TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- Add policy for users to check referral code availability
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'Users can read referral codes'
  ) THEN
    CREATE POLICY "Users can read referral codes"
      ON users FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;