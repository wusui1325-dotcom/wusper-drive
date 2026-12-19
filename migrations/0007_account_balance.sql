ALTER TABLE users ADD COLUMN balance_cny REAL NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS balance_transactions (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('topup', 'package', 'overage', 'retain', 'adjust')),
  amount_cny REAL NOT NULL,
  balance_after REAL NOT NULL,
  ref_order_no TEXT,
  note TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bal_tx_owner ON balance_transactions(owner_id, created_at DESC);

UPDATE users
SET balance_cny = COALESCE((
  SELECT SUM(amount_cny) FROM orders
  WHERE orders.owner_id = users.id AND orders.item_type = 'prepaid' AND orders.status = 'paid'
), 0)
WHERE balance_cny = 0;
