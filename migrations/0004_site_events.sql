-- Site events: the conversion funnel the owner measures (visits, tool use,
-- results, exports, paywall views). One row per event; rows sent by automated
-- probes carry probe = 1 so they never count toward the real results count.
-- Table name and columns follow the Shipsite measurement contract
-- (shipsite_events: id, name, path, sid, props, probe, occurred_at).

CREATE TABLE IF NOT EXISTS shipsite_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT,
  sid TEXT,
  props TEXT NOT NULL DEFAULT '{}',
  probe INTEGER NOT NULL DEFAULT 0,
  occurred_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred ON shipsite_events (name, occurred_at);
