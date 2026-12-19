-- Durable admin stats counters (bot blocks, human-verify failures)
CREATE TABLE IF NOT EXISTS admin_counters (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO admin_counters (key, value, updated_at) VALUES
  ('shield_blocked', 0, 0),
  ('human_verify_failed', 0, 0);
