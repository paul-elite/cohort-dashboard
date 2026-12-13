-- Class-day reminders (2026-12-13, the user: "send out links and reminder for todays class to everyone eligible").
-- One row per person per session, claimed before sending, so running the reminder again never emails anyone twice.
CREATE TABLE IF NOT EXISTS class_reminders (
  email TEXT NOT NULL,
  session_date TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (email, session_date)
);
