ALTER TABLE users ADD COLUMN suspended INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN suspended_reason TEXT;

INSERT OR IGNORE INTO moderation_settings (key, value, updated_at) VALUES
  ('ai_vision_csam_enabled', '1', 1764633600000),
  ('ai_text_guard_enabled', '1', 1764633600000),
  ('auto_suspend_csam_uploader', '1', 1764633600000),
  ('strict_media_pre_review', '0', 1764633600000);
