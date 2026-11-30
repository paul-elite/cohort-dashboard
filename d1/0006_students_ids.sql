-- Past students and recordings are edited from the admin page (2026-11-30), whose rows need a single id.
DROP TABLE IF EXISTS cohort_students;
CREATE TABLE cohort_students (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  cohort_number TEXT NOT NULL,
  full_name TEXT,
  added_at TEXT,
  UNIQUE (email, cohort_number)
);
