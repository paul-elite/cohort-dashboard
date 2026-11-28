-- The front page reads these from the settings row (2026-11-28), so they can be edited in /admin instead of in code:
-- the programme's name, when it starts, when registration closes, what it costs, and whether registration is open.
-- Dates are YYYY-MM-DD; the price is free text ("₦150,000", "Free"). Empty ones are simply not shown.
ALTER TABLE settings ADD COLUMN programme_name TEXT NOT NULL DEFAULT 'AI for Designers';
ALTER TABLE settings ADD COLUMN start_date TEXT;
ALTER TABLE settings ADD COLUMN close_date TEXT;
ALTER TABLE settings ADD COLUMN price TEXT NOT NULL DEFAULT '';
ALTER TABLE settings ADD COLUMN registration_open INTEGER NOT NULL DEFAULT 1;
