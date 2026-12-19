-- File visibility (public/private), per-file download cap, traffic analytics, and user billing circuit breakers
ALTER TABLE files ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public';
ALTER TABLE files ADD COLUMN max_downloads INTEGER;
ALTER TABLE files ADD COLUMN traffic_bytes_total INTEGER NOT NULL DEFAULT 0;

ALTER TABLE usage_daily ADD COLUMN download_bytes INTEGER NOT NULL DEFAULT 0;

ALTER TABLE users ADD COLUMN cb_daily_dl_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN cb_daily_dl_limit INTEGER NOT NULL DEFAULT 100;
ALTER TABLE users ADD COLUMN cb_monthly_up_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN cb_monthly_up_limit INTEGER NOT NULL DEFAULT 200;
ALTER TABLE users ADD COLUMN cb_daily_traffic_gb REAL NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN cb_block_overage_all INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS file_download_daily (
  file_id TEXT NOT NULL,
  date_key TEXT NOT NULL,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  bytes_served INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (file_id, date_key)
);

CREATE TABLE IF NOT EXISTS file_download_events (
  id TEXT PRIMARY KEY,
  file_id TEXT NOT NULL,
  share_code TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  date_key TEXT NOT NULL,
  bytes_served INTEGER NOT NULL DEFAULT 0,
  country TEXT,
  ip_hash TEXT,
  referer_host TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_fdl_events_file ON file_download_events(file_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fdl_events_owner_date ON file_download_events(owner_id, date_key);
