-- Changing the email on an account, and feedback from the Help page (2026-12-26).

-- A change waits here between its emailed links. Only the link's hash is stored.
--   stage 'old': the link went to the CURRENT address (someone not signed in asked); confirming it sends the next link
--   stage 'new': the link went to the NEW address; confirming it moves the account
CREATE TABLE IF NOT EXISTS email_changes (
  token_hash TEXT PRIMARY KEY,
  old_email TEXT NOT NULL,
  new_email TEXT NOT NULL,
  stage TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS email_changes_old ON email_changes (old_email);

-- every change that went through, so one can be traced or put back by hand
CREATE TABLE IF NOT EXISTS email_change_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  old_email TEXT NOT NULL,
  new_email TEXT NOT NULL,
  changed_at TEXT NOT NULL
);

-- messages left on /help
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT 'other',
  message TEXT NOT NULL,
  name TEXT,
  email TEXT,           -- typed by the sender, so a reply has somewhere to go; not checked
  account_email TEXT,   -- the signed-in account, when there was one
  page TEXT,
  ip_hash TEXT,
  status TEXT NOT NULL DEFAULT 'new'   -- new | done
);
CREATE INDEX IF NOT EXISTS feedback_created ON feedback (created_at);
