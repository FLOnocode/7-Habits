/*
  # Configure Avatars Storage Bucket

  1. Storage Setup
    - Creates 'avatars' storage bucket for user profile images
    - Configures bucket as public for easy avatar access
    - Sets file size limits and allowed MIME types

  2. Security Policies
    - INSERT policy: Authenticated users can upload to their own folder (userId)
    - SELECT policy: Anyone can view avatar images (public read access)
    - UPDATE policy: Authenticated users can update only their own avatars
    - DELETE policy: Authenticated users can delete only their own avatars

  3. File Restrictions
    - Maximum file size: 5MB
    - Allowed formats: JPEG, PNG, GIF, WebP
    - Files stored in user-specific folders: {userId}/{timestamp}.{ext}
*/

-- Create the avatars bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Policy: Allow authenticated users to upload avatars to their own folder
CREATE POLICY "Users can upload own avatars"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Anyone can view avatars (public read access)
CREATE POLICY "Anyone can view avatars"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'avatars');

-- Policy: Users can update only their own avatars
CREATE POLICY "Users can update own avatars"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Users can delete only their own avatars
CREATE POLICY "Users can delete own avatars"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );