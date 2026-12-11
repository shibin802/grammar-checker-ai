-- Site events: the conversion funnel the owner measures (visits, tool use,
-- results, exports, paywall views). One row per event; rows sent by automated
-- probes carry probe = 1 so they never count toward the real results count.

CREATE TABLE IF NOT EXISTS ship_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT,
  sid TEXT,
  props TEXT NOT NULL DEFAULT '{}',
  probe INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS ship_events_name_created ON ship_events (name, created_at);
