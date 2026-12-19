-- The page spec the builder is writing on a change, as far as it has come, drawn live on the change's card while the
-- round is made. `texo gen` writes this once as migrations/NNNN_spec.sql.
ALTER TABLE changes ADD COLUMN spec TEXT;
