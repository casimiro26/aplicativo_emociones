/*
  # Create detections table

  1. New Tables
    - `detections`
      - `id` (uuid, primary key) - Unique identifier for each detection
      - `emotion` (text) - Detected emotion (feliz, triste, enojado, sorprendido, neutral, miedo)
      - `gender` (text) - Detected gender (masculino, femenino)
      - `confidence` (integer) - Confidence level percentage (0-100)
      - `created_at` (timestamptz) - Timestamp when the detection was created
      
  2. Security
    - Enable RLS on `detections` table
    - Add policy for public read access (allows viewing all detections)
    - Add policy for public insert access (allows creating new detections)
    
  3. Notes
    - This table stores all emotion and gender detection results
    - Confidence values are stored as integers representing percentages
    - Created_at is automatically set to current timestamp on insert
*/

CREATE TABLE IF NOT EXISTS detections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  emotion text NOT NULL,
  gender text NOT NULL,
  confidence integer NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE detections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON detections
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access"
  ON detections
  FOR INSERT
  TO public
  WITH CHECK (true);
