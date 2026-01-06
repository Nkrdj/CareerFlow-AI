/*
  # Create Resumes Table

  1. New Tables
    - `resumes`
      - `id` (uuid, primary key) - Unique identifier for each resume
      - `user_id` (uuid, foreign key) - References auth.users, links resume to user
      - `name` (text) - Contact name
      - `phone` (text) - Contact phone number
      - `email` (text) - Contact email address
      - `linkedin_url` (text) - LinkedIn profile URL
      - `professional_summary` (text) - Professional summary section
      - `job_title` (text) - Current/most recent job title
      - `company` (text) - Current/most recent company
      - `work_dates` (text) - Employment dates
      - `work_description` (text) - Job description and responsibilities
      - `degree` (text) - Educational degree
      - `school` (text) - Educational institution
      - `graduation_date` (text) - Date of graduation
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp

  2. Security
    - Enable RLS on `resumes` table
    - Add policy for users to read their own resumes
    - Add policy for users to insert their own resumes
    - Add policy for users to update their own resumes
    - Add policy for users to delete their own resumes

  3. Notes
    - Each user can have multiple resumes
    - All resume data is private to the user who created it
    - Timestamps track creation and modification times
*/

CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  linkedin_url text DEFAULT '',
  professional_summary text DEFAULT '',
  job_title text DEFAULT '',
  company text DEFAULT '',
  work_dates text DEFAULT '',
  work_description text DEFAULT '',
  degree text DEFAULT '',
  school text DEFAULT '',
  graduation_date text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own resumes"
  ON resumes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resumes"
  ON resumes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resumes"
  ON resumes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own resumes"
  ON resumes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
