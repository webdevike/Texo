-- What the builder did for a change's latest round, as AI SDK message parts with how long it took (JSON
-- `{"parts": [...], "seconds": n}`), shown as the card's activity tree. `texo gen` writes this once as
-- migrations/NNNN_parts.sql.
ALTER TABLE changes ADD COLUMN parts TEXT;
