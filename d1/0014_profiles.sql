-- Student profiles (2026-12-19, the user: "lets have a profile page on Design Tales"): the name a student chooses for
-- themselves and their photo (an R2 object under profiles/ in the recordings bucket). Keyed by lower(email), so it
-- follows the person across cohorts. A missing row means: use the registration's name and the generated avatar.
CREATE TABLE IF NOT EXISTS student_profiles (
  email TEXT PRIMARY KEY,
  name TEXT,
  photo_key TEXT,
  updated_at TEXT NOT NULL
);
