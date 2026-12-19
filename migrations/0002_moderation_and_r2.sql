ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user';
ALTER TABLE files ADD COLUMN sha256 TEXT;
ALTER TABLE files ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'approved';
ALTER TABLE files ADD COLUMN moderation_reason TEXT;
ALTER TABLE files ADD COLUMN risk_flags TEXT DEFAULT '[]';

CREATE INDEX IF NOT EXISTS idx_files_mod_status ON files(moderation_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_files_sha256 ON files(sha256);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  ticket_no TEXT UNIQUE NOT NULL,
  file_id TEXT,
  share_code TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('csam', 'political', 'copyright', 'malware', 'other')),
  description TEXT,
  reporter_contact TEXT,
  reporter_ip_hash TEXT,
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'open',
  resolution_note TEXT,
  created_at INTEGER NOT NULL,
  resolved_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, priority, created_at DESC);

CREATE TABLE IF NOT EXISTS hash_blocklist (
  sha256 TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT 'csam',
  source TEXT NOT NULL DEFAULT 'manual',
  note TEXT,
  added_by TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS csam_incidents (
  id TEXT PRIMARY KEY,
  incident_no TEXT UNIQUE NOT NULL,
  file_id TEXT,
  share_code TEXT,
  filename TEXT,
  sha256 TEXT,
  uploader_id TEXT,
  trigger_source TEXT NOT NULL,
  action_taken TEXT NOT NULL,
  compliance_status TEXT NOT NULL DEFAULT 'pending_report',
  external_ref TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_csam_status ON csam_incidents(compliance_status, created_at DESC);

CREATE TABLE IF NOT EXISTS moderation_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'political',
  pattern TEXT NOT NULL,
  match_type TEXT NOT NULL DEFAULT 'keyword',
  severity TEXT NOT NULL DEFAULT 'high',
  auto_action TEXT NOT NULL DEFAULT 'pending_review',
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS moderation_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mod_logs_time ON moderation_logs(created_at DESC);

INSERT OR IGNORE INTO moderation_rules (id, name, category, pattern, match_type, severity, auto_action, enabled, created_at) VALUES
  ('rule_pol_01', '政治敏感詞庫（基本）', 'political', '政治宣傳,非法集會,顛覆政權,敏感文件', 'keyword', 'high', 'pending_review', 1, 1764633600000),
  ('rule_pol_02', '涉政高風險標識', 'political', '機密政情,違禁政治,煽動動亂', 'keyword', 'critical', 'quarantine', 1, 1764633600000),
  ('rule_csam_01', 'CSAM 檔名關鍵詞攔截', 'csam', 'csam,cp_leak,child_abuse', 'keyword', 'critical', 'quarantine', 1, 1764633600000);
