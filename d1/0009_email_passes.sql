-- Personal links in cohort emails (2026-12-09): "let them have some kind of a direct link provided they can get an email".
-- Each pass signs one student in and opens one page. Unlike login_links it can be used more than once until it expires,
-- so a student can click the same email again next week. Only the token's hash is stored.
CREATE TABLE IF NOT EXISTS email_passes (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  next TEXT NOT NULL DEFAULT '/dashboard',
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
