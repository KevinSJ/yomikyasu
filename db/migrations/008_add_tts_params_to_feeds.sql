-- +migrate Up
ALTER TABLE feeds ADD COLUMN voice_name TEXT;
ALTER TABLE feeds ADD COLUMN speaking_rate REAL DEFAULT 1.5;
ALTER TABLE feeds ADD COLUMN pitch REAL DEFAULT 0.0;

-- +migrate Down
-- Note: SQLite doesn't support dropping columns easily, but for completeness:
-- ALTER TABLE feeds DROP COLUMN voice_name;
-- ALTER TABLE feeds DROP COLUMN speaking_rate;
-- ALTER TABLE feeds DROP COLUMN pitch;
