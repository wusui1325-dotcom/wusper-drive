-- Admin device FCM tokens for push notifications (no persistent foreground service)
CREATE TABLE IF NOT EXISTS admin_fcm_tokens (
  token TEXT PRIMARY KEY,
  platform TEXT NOT NULL DEFAULT 'android',
  app_id TEXT NOT NULL DEFAULT 'com.wusper.driveadmin',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);
