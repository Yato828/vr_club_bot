CREATE TABLE content_versions (
  revision INTEGER PRIMARY KEY,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  document TEXT NOT NULL CHECK (json_valid(document))
);

CREATE TABLE game_covers (
  digest TEXT PRIMARY KEY,
  content BLOB NOT NULL
);

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX admin_sessions_expiration ON admin_sessions (expires_at);
