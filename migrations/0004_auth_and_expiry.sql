-- 0004: 正式帳號系統（密碼 PBKDF2 + Google OAuth）與到期緩和/緩衝/清除政策

ALTER TABLE users ADD COLUMN password_hash TEXT;
ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'password';
ALTER TABLE users ADD COLUMN google_sub TEXT;

-- 佔位時期的既有帳號沒有密碼雜湊，標記為 legacy：
-- 舊的免密碼登入流程已移除，這些帳號無法再登入（資料保留，可由管理員協助處理）。
-- 只改寫仍是預設 password 且沒有雜湊的列，因此重複執行不會把 Google 帳號改成 legacy。
UPDATE users SET auth_provider = 'legacy' WHERE password_hash IS NULL AND auth_provider = 'password';

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;

-- 單例鍵值表：用於首位 Google 使用者的管理員引導（race-safe bootstrap）
CREATE TABLE IF NOT EXISTS site_meta (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at INTEGER NOT NULL
);

-- 檔案保留（充值保留）訂單關聯的檔案
ALTER TABLE orders ADD COLUMN file_id TEXT;
CREATE INDEX IF NOT EXISTS idx_orders_file ON orders(file_id);
