CREATE TABLE changes (
 id TEXT PRIMARY KEY, prompt TEXT NOT NULL, state TEXT NOT NULL, url TEXT, error TEXT, who TEXT,
 user TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'change', restore TEXT, page TEXT
);
CREATE UNIQUE INDEX one_active ON changes ((1)) WHERE state NOT IN ('live','failed','discarded');
CREATE TABLE versions (
 n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, layer TEXT NOT NULL, commit_sha TEXT NOT NULL, build TEXT NOT NULL,
 at TEXT NOT NULL, prompt TEXT NOT NULL, who TEXT NOT NULL
);
