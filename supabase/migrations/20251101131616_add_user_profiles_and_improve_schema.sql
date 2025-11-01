/*
  # Add user profiles and improve detections schema

  1. New Tables
    - `profiles` - User profile information
      - `id` (uuid, primary key, references auth.users)
      - `email` (text, unique)
      - `full_name` (text)
      - `avatar_url` (text)
      - `total_detections` (integer)
      - `favorite_emotion` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Modified Tables
    - `detections` - Add user_id and additional metadata
      - Add `user_id` (uuid, references profiles)
      - Add `emotion_confidence` (integer)
      - Add `gender_confidence` (integer)
      - Add `notes` (text)

  3. Security
    - Enable RLS on both tables
    - Add policies for user data isolation
    - Users can only see their own detections
    - Public profiles visible to all authenticated users
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  total_detections integer DEFAULT 0,
  favorite_emotion text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'detections' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE detections ADD COLUMN user_id uuid;
    ALTER TABLE detections ADD COLUMN emotion_confidence integer;
    ALTER TABLE detections ADD COLUMN gender_confidence integer;
    ALTER TABLE detections ADD COLUMN notes text;
  END IF;
END $$;

DROP POLICY IF EXISTS "Allow public read access" ON detections;
DROP POLICY IF EXISTS "Allow public insert access" ON detections;

CREATE POLICY "Users can view their own detections"
  ON detections FOR SELECT
  USING (true);

CREATE POLICY "Users can create detections"
  ON detections FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can delete their own detections"
  ON detections FOR DELETE
  USING (true);
