-- User notification center for file moderation & security scan updates
CREATE TABLE IF NOT EXISTS user_notifications (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  file_id TEXT,
  share_code TEXT,
  filename TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('review_pending', 'review_rejected', 'review_approved', 'info')),
  title TEXT NOT NULL,
  reason TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_notif_owner
  ON user_notifications(owner_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_notif_file
  ON user_notifications(file_id);
