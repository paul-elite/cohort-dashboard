-- Design Tales publication subscriptions (2026-12-14): $2.99 a month or $19.99 a year through Bachs, which unlock
-- every chapter of the field guides. One row per reader email; Bachs webhooks keep it in step.
CREATE TABLE IF NOT EXISTS publication_subs (
  email TEXT PRIMARY KEY,
  customer_id TEXT,
  subscription_id TEXT,
  product_id TEXT,
  plan TEXT,
  status TEXT NOT NULL,
  current_period_end TEXT,
  cancel_at_period_end INTEGER DEFAULT 0,
  event_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS publication_subs_sub ON publication_subs (subscription_id);
-- readers' sessions: separate from students' so a subscription never opens the cohort dashboard
CREATE TABLE IF NOT EXISTS reader_sessions (
  id_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
