/*
  # Add Preferred Language Column

  1. New Columns
    - `preferred_language` (varchar, default 'en')
      - Stores user's language preference ('en' or 'fr')
      - Defaults to English for new users
      - Supports future language additions

  2. Data Migration
    - All existing users default to 'en' (English)
    - No data loss, backward compatible

  3. Security
    - No changes to RLS policies needed
    - Column is readable and writable by authenticated users
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'preferred_language'
  ) THEN
    ALTER TABLE users ADD COLUMN preferred_language varchar(2) DEFAULT 'en';
  END IF;
END $$;
