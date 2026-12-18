-- The guestbook's one table. at: milliseconds since 1970. who: a salted hash of the writer's address, kept only to
-- count how much one address writes (worker.js).
CREATE TABLE IF NOT EXISTS entries (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT    NOT NULL,
  text TEXT    NOT NULL,
  at   INTEGER NOT NULL,
  who  TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS entries_who ON entries (who, at);
CREATE INDEX IF NOT EXISTS entries_at  ON entries (at);
