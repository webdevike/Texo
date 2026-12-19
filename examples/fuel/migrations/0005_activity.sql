-- What the builder is doing right now on a change, in plain words ("Writing the Overview page", "Checking types"),
-- shown live on the change's card. `texo gen` writes this once as migrations/NNNN_activity.sql.
ALTER TABLE changes ADD COLUMN activity TEXT;
