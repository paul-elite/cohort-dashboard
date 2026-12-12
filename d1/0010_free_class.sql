-- One free class for students of earlier cohorts (2026-12-12): "create a system and a banner and the flow for them
-- to choose one class and attend for free". A personal link (only its hash is kept) opens /free-class for that
-- person; they pick one of the sessions still to come. One pick per person, changeable until that class starts.
CREATE TABLE IF NOT EXISTS free_class_passes (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE IF NOT EXISTS free_class_picks (
  email TEXT PRIMARY KEY,
  session_date TEXT NOT NULL,
  picked_at TEXT NOT NULL
);
