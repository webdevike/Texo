CREATE TABLE changes (
 id TEXT PRIMARY KEY, prompt TEXT NOT NULL, state TEXT NOT NULL, url TEXT
);
CREATE UNIQUE INDEX one_active ON changes ((1)) WHERE state NOT IN ('live','failed','discarded');
