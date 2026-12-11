-- Bring the schema to this plan's backend contract (backend-contract.md):
-- the paid tool is the deep check (cloud Gemini Flash, metered per month),
-- the plans table becomes pay_plans with the pricing contract's real numbers,
-- orders becomes pay_orders, usage counters track deep checks, and every
-- deep-check request is stored with its input purged after 7 days.

-- users gain the Google subject id the sign-in contract keys on.
ALTER TABLE users ADD COLUMN google_sub TEXT;
UPDATE users SET google_sub = id WHERE google_sub IS NULL;

-- sessions: the token column is the row id the contract names.
ALTER TABLE sessions RENAME COLUMN token TO id;

-- usage counters: monthly deep-check allowance.
ALTER TABLE usage_counters RENAME COLUMN month TO period;
ALTER TABLE usage_counters RENAME COLUMN rewrites_used TO deep_check_used;

-- plans -> pay_plans, renamed columns and the pricing contract's numbers
-- (free 2,000 chars; Pro $9.95/mo 100 deep checks, 30,000 chars, annual $99;
-- Studio $24.95/mo 400 deep checks, 150,000 chars, annual $249).
ALTER TABLE plans RENAME TO pay_plans;
ALTER TABLE pay_plans RENAME COLUMN tier TO id;
ALTER TABLE pay_plans RENAME COLUMN label TO name;
ALTER TABLE pay_plans RENAME COLUMN period TO billing_period;
ALTER TABLE pay_plans ADD COLUMN deep_check_monthly INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pay_plans ADD COLUMN max_chars INTEGER NOT NULL DEFAULT 2000;
UPDATE pay_plans SET deep_check_monthly = rewrites_monthly, max_chars = max_check_chars;
INSERT OR REPLACE INTO pay_plans (id, name, price_usd, billing_period, rewrites_monthly, max_check_chars, deep_check_monthly, max_chars) VALUES
  ('free',          'Free',          0,     'month', 0,   2000,   0,   2000),
  ('pro',           'Pro',           9.95,  'month', 100, 30000,  100, 30000),
  ('pro-annual',    'Pro yearly',    99,    'year',  100, 30000,  100, 30000),
  ('studio',        'Studio',        24.95, 'month', 400, 150000, 400, 150000),
  ('studio-annual', 'Studio yearly', 249,   'year',  400, 150000, 400, 150000);

-- orders -> pay_orders with the billing period and the provider's own
-- reference id the webhook writes.
ALTER TABLE orders RENAME TO pay_orders;
ALTER TABLE pay_orders ADD COLUMN billing_period TEXT;
ALTER TABLE pay_orders ADD COLUMN provider_ref TEXT;

-- Every deep-check request is recorded; its input is purged after 7 days
-- (the API deletes older rows on each request).
CREATE TABLE IF NOT EXISTS deep_check_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  input_text TEXT,
  created_at INTEGER NOT NULL
);

-- The contract's indexes.
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_user_period ON usage_counters(user_id, period);
CREATE INDEX IF NOT EXISTS idx_pay_orders_user ON pay_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_deep_check_created ON deep_check_requests(created_at);
