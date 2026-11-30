-- Class recordings for past cohorts (2026-11-30). The videos sit in R2 (bucket cohort-recordings); a recording
-- can be watched only by an admin or a student of its cohort. cohort_students lists who was in each past cohort
-- (copied from the old Supabase registrations), apart from this cohort's registrations and payments.
CREATE TABLE IF NOT EXISTS recordings (
  id TEXT PRIMARY KEY,
  cohort_number TEXT NOT NULL,
  title TEXT NOT NULL,
  date TEXT,
  file_key TEXT NOT NULL,
  size INTEGER,
  duration INTEGER,
  position INTEGER DEFAULT 0,
  published INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS cohort_students (
  email TEXT NOT NULL,
  cohort_number TEXT NOT NULL,
  full_name TEXT,
  added_at TEXT,
  PRIMARY KEY (email, cohort_number)
);
