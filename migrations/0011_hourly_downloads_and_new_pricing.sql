-- Hourly download usage tracking (30 free/hour) and daily upload overage tracking (60 free/day)
CREATE TABLE IF NOT EXISTS usage_hourly (
  owner_id TEXT NOT NULL,
  hour_key TEXT NOT NULL,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  download_bytes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (owner_id, hour_key)
);

ALTER TABLE usage_daily ADD COLUMN overage_uploads INTEGER NOT NULL DEFAULT 0;
