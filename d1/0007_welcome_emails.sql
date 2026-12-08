-- Who has been sent the welcome email (the user, 2026-12-08: "let this be sent to any new person who joins").
-- One row per address and cohort, written before the send so it never goes out twice.
CREATE TABLE IF NOT EXISTS welcome_emails (
  email TEXT NOT NULL,
  cohort_number TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (email, cohort_number)
);

-- the first five, sent by hand on 2026-12-08
INSERT OR IGNORE INTO welcome_emails (email, cohort_number, sent_at) VALUES
  ('elitethedev@gmail.com', '3', '2026-12-08T17:53:00.000Z'),
  ('centurythecreator@gmail.com', '3', '2026-12-08T17:53:00.000Z'),
  ('covenantdumebi8@gmail.com', '3', '2026-12-08T17:53:00.000Z'),
  ('sopuruchidivine378@gmail.com', '3', '2026-12-08T17:53:00.000Z'),
  ('ogagajohn8@gmail.com', '3', '2026-12-08T17:53:00.000Z');
