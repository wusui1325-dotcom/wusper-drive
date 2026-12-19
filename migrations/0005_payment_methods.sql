CREATE TABLE IF NOT EXISTS payment_methods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  image_storage_backend TEXT,
  image_storage_key TEXT,
  link_url TEXT,
  link_label TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_methods_sort ON payment_methods(enabled, sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS payment_page_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO payment_page_config (key, value, updated_at) VALUES
  ('header_tip', '請選擇付款方式，付款時請備註訂單編號', 1764633600000),
  ('footer_note', '更多支付方式可聯繫 bill@wusper.com', 1764633600000);
