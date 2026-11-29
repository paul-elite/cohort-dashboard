-- Paying for a place through Bachs (2026-11-29). A payment is one checkout for one email; the registration row
-- records when it was paid, so the admin's list shows who has. Nothing here holds card details: Bachs does.
ALTER TABLE cohort_registrations ADD COLUMN paid_at TEXT;
ALTER TABLE cohort_registrations ADD COLUMN payment_ref TEXT;
CREATE TABLE cohort_payments (
  reference TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  cohort_number TEXT,
  checkout_id TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  paid_at TEXT
);
CREATE INDEX cohort_payments_email ON cohort_payments (email);
