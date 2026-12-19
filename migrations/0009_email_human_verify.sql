-- Personal email human verification for registration (1 email = 1 registration)
CREATE TABLE IF NOT EXISTS email_verifications (
  canonical_email TEXT PRIMARY KEY,
  raw_email TEXT NOT NULL,
  username TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'verified' CHECK(status IN ('verified', 'consumed')),
  verified_at INTEGER NOT NULL,
  consumed_at INTEGER,
  user_id TEXT,
  subject_raw TEXT
);

CREATE INDEX IF NOT EXISTS idx_email_verifications_username
  ON email_verifications(username, status, verified_at DESC);
