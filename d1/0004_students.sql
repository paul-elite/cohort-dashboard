-- Students sign in too (2026-11-30): with Google or an email link, into the dashboard only. Their sessions are
-- kept apart from admins' so a student session can never reach the admin API. A sign-in link remembers whether
-- it was asked for by an admin or a student.
CREATE TABLE IF NOT EXISTS student_sessions (
  id_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
ALTER TABLE login_links ADD COLUMN role TEXT NOT NULL DEFAULT 'admin';
