-- The cohort site on Cloudflare D1 (2026-11-27), moved from the Supabase project "cohort-dashboard", which
-- paused when idle and took the site down with it. Same tables and columns; booleans are 0/1, and lists and
-- pages are JSON text (the Worker turns them back into JSON for the browser).

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand TEXT NOT NULL DEFAULT '',
  workspace TEXT NOT NULL DEFAULT '',
  meet_link TEXT NOT NULL DEFAULT '',
  cohort_name TEXT NOT NULL DEFAULT '',
  cohort_number INTEGER NOT NULL DEFAULT 1,
  live_title TEXT NOT NULL DEFAULT '',
  live_date TEXT,
  live_on INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  time_label TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  page TEXT,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'zip',
  href TEXT NOT NULL DEFAULT '',
  added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS tools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mark TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#1d1d1f',
  href TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS starter_todos (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cohort_registrations (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  cohort_number INTEGER,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  location TEXT,
  level TEXT,
  link TEXT,
  goals TEXT,
  heard_from TEXT
);
-- one registration per email per cohort
CREATE UNIQUE INDEX IF NOT EXISTS cohort_registrations_once ON cohort_registrations (coalesce(cohort_number, 0), lower(email));

CREATE TABLE IF NOT EXISTS admins (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Sign-in: a one-time link by email (15 minutes), then a session cookie (30 days). Only hashes are stored.
CREATE TABLE IF NOT EXISTS login_links (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  id_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- A first row so the site has its settings before the content is copied over
INSERT OR IGNORE INTO settings (id, brand, workspace, cohort_name, cohort_number) VALUES (1, 'DesignTales', 'DesignTales', 'DesignTales', 1);
