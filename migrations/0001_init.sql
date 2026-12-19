CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  share_code TEXT UNIQUE NOT NULL,
  owner_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  tier TEXT NOT NULL CHECK(tier IN ('perm', '30d', '7d')),
  storage_backend TEXT NOT NULL DEFAULT 'kv',
  storage_key TEXT NOT NULL,
  downloads_total INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  expires_at INTEGER,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_files_owner ON files(owner_id, deleted_at, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_files_share ON files(share_code);

CREATE TABLE IF NOT EXISTS usage_daily (
  owner_id TEXT NOT NULL,
  date_key TEXT NOT NULL,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  uploads_count INTEGER NOT NULL DEFAULT 0,
  upload_bytes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (owner_id, date_key)
);

CREATE TABLE IF NOT EXISTS usage_monthly (
  owner_id TEXT NOT NULL,
  month_key TEXT NOT NULL,
  uploads_count INTEGER NOT NULL DEFAULT 0,
  upload_bytes INTEGER NOT NULL DEFAULT 0,
  overage_uploads INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (owner_id, month_key)
);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  pack_code TEXT NOT NULL,
  pack_name TEXT NOT NULL,
  uploads_total INTEGER NOT NULL,
  uploads_used INTEGER NOT NULL DEFAULT 0,
  bytes_limit INTEGER NOT NULL,
  bytes_used INTEGER NOT NULL DEFAULT 0,
  price_cny REAL NOT NULL,
  purchased_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_packages_owner ON packages(owner_id, status, expires_at);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_no TEXT UNIQUE NOT NULL,
  owner_id TEXT NOT NULL,
  item_type TEXT NOT NULL,
  item_code TEXT NOT NULL,
  item_name TEXT NOT NULL,
  amount_cny REAL NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'wechat',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  paid_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_orders_owner ON orders(owner_id, created_at DESC);
