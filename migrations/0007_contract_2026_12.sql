-- The 2026-12 pricing contract (the approved plan's pricing.md):
-- Free $0 (on-device check, 0 cloud generations);
-- Pro $8/month (590 cloud generations a month);
-- Pro yearly $80/year, billed yearly, same 590 a month;
-- Credit pack $3.99 once (140 cloud generations, never expire, nothing renews).
-- deep_check_monthly is the metered allowance the backend's /api/deep-check
-- and /api/pay/plan read; the site's copy calls it "cloud generations".
UPDATE pay_plans SET price_usd = 8,
  rewrites_monthly = 590, max_check_chars = 30000,
  deep_check_monthly = 590, max_chars = 30000
WHERE id = 'pro';

UPDATE pay_plans SET price_usd = 80,
  rewrites_monthly = 590, max_check_chars = 30000,
  deep_check_monthly = 590, max_chars = 30000
WHERE id = 'pro-annual';

INSERT OR REPLACE INTO pay_plans
  (id, name, price_usd, billing_period, rewrites_monthly, max_check_chars, deep_check_monthly, max_chars)
VALUES
  ('pack', 'Credit pack', 3.99, 'none', 140, 30000, 140, 30000);
