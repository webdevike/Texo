-- The assistant: each user's conversation, the turns the watcher answers, a draft change's rounds and the record
-- changes the assistant proposes. `texo gen` writes this once as migrations/NNNN_assistant.sql.
CREATE TABLE assistant_turns (
 id TEXT PRIMARY KEY, user TEXT NOT NULL, state TEXT NOT NULL, at TEXT NOT NULL, error TEXT
);
CREATE UNIQUE INDEX assistant_one_turn ON assistant_turns (user) WHERE state IN ('queued','running');
CREATE TABLE assistant_messages (
 n INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT NOT NULL, role TEXT NOT NULL, turn TEXT, at TEXT NOT NULL,
 body TEXT NOT NULL
);
CREATE INDEX assistant_messages_user ON assistant_messages (user, n);
CREATE TABLE assistant_rounds (
 change_id TEXT NOT NULL, n INTEGER NOT NULL, prompt TEXT NOT NULL, summary TEXT, url TEXT, at TEXT NOT NULL,
 PRIMARY KEY (change_id, n)
);
CREATE TABLE assistant_actions (
 id TEXT PRIMARY KEY, user TEXT NOT NULL, turn TEXT, tbl TEXT NOT NULL, op TEXT NOT NULL, record INTEGER,
 payload TEXT NOT NULL, before TEXT, title TEXT NOT NULL, state TEXT NOT NULL, error TEXT, result INTEGER,
 at TEXT NOT NULL
);
-- A change asked for in the chat reports there; `step` is where the builder is (planning, building, checking) and
-- `revision` the instruction of the round being made (or `back:<n>`).
ALTER TABLE changes ADD COLUMN chat INTEGER NOT NULL DEFAULT 0;
ALTER TABLE changes ADD COLUMN step TEXT;
ALTER TABLE changes ADD COLUMN revision TEXT;
-- The builder's instruction for a chat change (`prompt` is its short title).
ALTER TABLE changes ADD COLUMN instruction TEXT;
