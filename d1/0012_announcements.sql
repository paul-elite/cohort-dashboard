-- One-off emails to the cohort (2026-12-13): "join from your dashboard", "the recording and notes are up".
-- One row per person per announcement, claimed before sending, so a second run never emails anyone twice.
CREATE TABLE IF NOT EXISTS announcements (
  announcement TEXT NOT NULL,
  email TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (announcement, email)
);
