-- Compatibility step for deployments that already ran the earlier 0004, which
-- created the events table as ship_events with a created_at column. Shipsite
-- reads shipsite_events (name, path, props, occurred_at), so the recorded rows
-- are copied over and the old table dropped — no already-recorded event is
-- lost. The target table is created here too, because a deployment that ran
-- the old 0004 has only ship_events: on a fresh database 0004 already made
-- shipsite_events and these CREATEs are no-ops, and ship_events never
-- existed, so the guarded CREATE makes the copy a no-op over an empty table
-- and the DROP removes it again.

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

CREATE TABLE IF NOT EXISTS ship_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT,
  sid TEXT,
  props TEXT NOT NULL DEFAULT '{}',
  probe INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO shipsite_events (name, path, sid, props, probe, occurred_at)
SELECT name, path, sid, props, probe, created_at
FROM ship_events;

DROP TABLE IF EXISTS ship_events;
