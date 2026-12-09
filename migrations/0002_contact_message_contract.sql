-- Bring shipsite_contact_messages to the platform's contact-row contract:
-- every row carries id "msg_" + 16 hex chars, the page path, a JSON payload
-- with the visitor's name, email and message, and created_at. QA's probe and
-- the owner's inbox read that shape; rows already stored keep their content.

CREATE TABLE shipsite_contact_messages_v2 (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO shipsite_contact_messages_v2 (id, path, payload, created_at)
SELECT 'msg_' || substr(lower(hex(randomblob(8))), 1, 16),
       '/contact/',
       json_object('name', '', 'email', email, 'message', message, 'ip', ip),
       created_at
FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_v2 RENAME TO shipsite_contact_messages;
