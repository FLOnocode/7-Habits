/*
# Security hardening: block anonymous data access and remove public avatars policy

1. Purpose
   - Close the "Public Can See Object in GraphQL Schema" and "Signed-In Users
     Can See Other Rows" security findings reported by Supabase advisors.

2. Storage changes
   - Drop the broad "Anyone can view avatars" SELECT policy on storage.objects.
     That policy allowed ANY visitor (even unauthenticated ones) to read every
     object in the avatars bucket by bucket_id. Avatar access will instead
     rely on the owner-scoped policies that already exist for authenticated
     users.

3. Table privilege changes
   - REVOKE SELECT from the `anon` role on:
     - public.daily_logs
     - public.friendships
     - public.user_badges
     - public.users
     - public.weight_entries
     This removes these tables from the public GraphQL schema so anonymous
     visitors can no longer read other users' data.

4. What is intentionally NOT changed
   - Privileges for the `authenticated` role are left untouched. Every RLS
     policy on these tables is scoped `TO authenticated` with an
     `auth.uid() = user_id` ownership check, so signed-in users keep exactly
     the access they had before. Only the anonymous (not logged in) role loses
     read access.

5. Idempotency
   - DROP POLICY IF EXISTS and REVOKE ... (no-op if already applied) make this
     migration safe to re-run.
*/

DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;

REVOKE SELECT ON public.daily_logs FROM anon;
REVOKE SELECT ON public.friendships FROM anon;
REVOKE SELECT ON public.user_badges FROM anon;
REVOKE SELECT ON public.users FROM anon;
REVOKE SELECT ON public.weight_entries FROM anon;
