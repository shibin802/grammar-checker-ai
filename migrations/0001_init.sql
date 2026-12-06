-- Grammar Checker AI: the tables the Worker keeps.
-- Sign-in (Google), the contact form, the paid plans and the usage counters
-- that decide how many cloud rewrites a signed-in visitor has left this month.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  tier TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS usage_counters (
  user_id TEXT NOT NULL REFERENCES users(id),
  month TEXT NOT NULL, -- YYYY-MM
  rewrites_used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, month)
);

CREATE TABLE IF NOT EXISTS plans (
  tier TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  price_usd REAL NOT NULL,
  period TEXT NOT NULL, -- month | year
  rewrites_monthly INTEGER NOT NULL,
  max_check_chars INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  tier TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  status TEXT NOT NULL, -- pending | paid | refunded
  provider TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- The tiers exactly as the pricing contract and content/pricing.json state
-- them. A price change adds a row and retires the old one; never edit these.
INSERT OR REPLACE INTO plans (tier, label, price_usd, period, rewrites_monthly, max_check_chars) VALUES
  ('free', 'Free', 0, 'month', 0, 3000),
  ('pro', 'Pro', 9, 'month', 200, 10000),
  ('pro-annual', 'Pro yearly', 84, 'year', 200, 10000),
  ('studio', 'Studio', 19, 'month', 900, 50000),
  ('studio-annual', 'Studio yearly', 168, 'year', 900, 50000);
