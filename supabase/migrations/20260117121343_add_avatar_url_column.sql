/*
  # Add avatar_url column to users table

  1. New Columns
    - `avatar_url` (text, nullable) - URL to uploaded avatar image

  2. Changes
    - Added avatar_url column to support custom avatar images
    - Users can now upload images or use generated avatars
*/

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url text;