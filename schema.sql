-- Expense Splitter database schema (PostgreSQL)
-- Matches the live database. Safe to re-run: existing tables are left untouched.
--
-- Usage:  psql "$DATABASE_URL" -f schema.sql
--
-- Note: the server's error handling relies on the default constraint names
-- `groups_name_key` and `participants_group_id_name_key`, so don't rename them.

CREATE TABLE IF NOT EXISTS groups (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS participants (
  id        SERIAL PRIMARY KEY,
  group_id  INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  UNIQUE (group_id, name)
);

CREATE TABLE IF NOT EXISTS expenses (
  id           SERIAL PRIMARY KEY,
  group_id     INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  paid_by      INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  description  TEXT NOT NULL,
  amount       INTEGER NOT NULL CHECK (amount > 0),  -- in cents
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
