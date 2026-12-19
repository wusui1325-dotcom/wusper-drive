ALTER TABLE files ADD COLUMN risk_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE files ADD COLUMN scan_summary TEXT;

CREATE TABLE IF NOT EXISTS moderation_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO moderation_settings (key, value, updated_at) VALUES
  ('auto_quarantine_score', '80', 1764633600000),
  ('auto_review_score', '40', 1764633600000),
  ('report_auto_hold_threshold', '2', 1764633600000),
  ('auto_hold_executables', '1', 1764633600000),
  ('repeat_offender_boost', '30', 1764633600000),
  ('csam_auto_quarantine', '1', 1764633600000);
