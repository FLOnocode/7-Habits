/*
# Create email_log table

1. New Tables
- `email_log`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `email_type` (text, not null) — kind of email sent: 'welcome', 'badge_congrats'
  - `recipient_email` (text, not null) — destination email address
  - `subject` (text, not null) — email subject line
  - `status` (text, not null, default 'sent') — 'sent' or 'failed'
  - `created_at` (timestamp, defaults to now)

2. Purpose
- Tracks emails sent through the send-email edge function (Resend), so the app
  can avoid sending duplicate emails (e.g. a badge congrats sent twice) and
  keep a history of notifications per user.

3. Security
- RLS enabled on `email_log`.
- Owner-scoped CRUD for authenticated users only: each user can read, insert,
  update and delete only their own email log rows.

4. Notes
- The send-email edge function also uses this table via the user's JWT
  (verify_jwt enabled), so logging happens under the caller's identity.
*/

CREATE TABLE IF NOT EXISTS email_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  email_type text NOT NULL,
  recipient_email text NOT NULL,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'sent',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE email_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_email_log" ON email_log;
CREATE POLICY "select_own_email_log" ON email_log FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_email_log" ON email_log;
CREATE POLICY "insert_own_email_log" ON email_log FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_email_log" ON email_log;
CREATE POLICY "update_own_email_log" ON email_log FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_email_log" ON email_log;
CREATE POLICY "delete_own_email_log" ON email_log FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_email_log_user_type ON email_log (user_id, email_type, created_at);
