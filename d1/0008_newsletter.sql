-- The Design Tales newsletter (the user, 2026-12-09: "set up a newsletter on design tales"; own list, not Substack).
-- subscribers: one row per address. status 'active' or 'unsubscribed'; token is the secret in their unsubscribe link.
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'active',
  token TEXT NOT NULL UNIQUE,
  source TEXT,
  created_at TEXT NOT NULL,
  unsubscribed_at TEXT
);
-- issues: written and sent from /admin. body is plain text with a little markdown (## heading, - list, **bold**, [link](url)).
CREATE TABLE IF NOT EXISTS newsletter_issues (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL DEFAULT '',
  preheader TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT NOT NULL,
  sent_at TEXT,
  sent_count INTEGER NOT NULL DEFAULT 0
);
-- who each issue has gone to, so a send can be done in batches and never reaches anyone twice
CREATE TABLE IF NOT EXISTS newsletter_sends (
  issue_id TEXT NOT NULL,
  email TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (issue_id, email)
);
