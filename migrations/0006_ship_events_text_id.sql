-- The browser kit reports each event with its own id ("evt_…" text, made by
-- the route). The table from 0004/0005 declares id INTEGER, so every insert
-- with a text id fails with "datatype mismatch" and shipsite_events stays
-- empty. Rebuild the table with a TEXT primary key, keeping every column and
-- already-recorded row (each gets a fresh evt_ id), and recreate the index.

CREATE TABLE IF NOT EXISTS shipsite_events_new (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  sid TEXT,
  props TEXT NOT NULL DEFAULT '{}',
  probe INTEGER NOT NULL DEFAULT 0,
  occurred_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO shipsite_events_new (id, name, path, sid, props, probe, occurred_at)
SELECT 'evt_' || lower(hex(randomblob(8))), name, path, sid, props, probe, occurred_at
FROM shipsite_events;

DROP TABLE IF EXISTS shipsite_events;
ALTER TABLE shipsite_events_new RENAME TO shipsite_events;

CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred ON shipsite_events (name, occurred_at);
