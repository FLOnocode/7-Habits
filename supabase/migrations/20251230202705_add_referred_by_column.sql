/*
  # Add referred_by column to users

  1. Changes
    - Add `referred_by` column to `users` table
      - Type: uuid, references users(id)
      - Stores the ID of the user who referred this user
    
  2. Security
    - No additional policies needed (existing policies cover this)
*/

-- Add referred_by column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'referred_by'
  ) THEN
    ALTER TABLE users ADD COLUMN referred_by uuid REFERENCES users(id);
    CREATE INDEX IF NOT EXISTS idx_users_referred_by ON users(referred_by);
  END IF;
END $$;