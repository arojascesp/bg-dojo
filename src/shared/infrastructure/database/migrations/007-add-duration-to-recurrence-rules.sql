-- Add duration column to recurrence_rules
-- duration stores the session length as a human-readable string (e.g. "60min", "1h30m", "90 minutos")
ALTER TABLE recurrence_rules
  ADD COLUMN duration VARCHAR(50) NOT NULL DEFAULT '' AFTER end_date;
