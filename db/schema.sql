-- db/schema.sql — creates the table that stores contact form messages.
-- Run it once on the database server (see README for the exact command).

CREATE TABLE IF NOT EXISTS messages (
  id          SERIAL PRIMARY KEY,                  -- a number Postgres counts up automatically: 1, 2, 3...
  name        VARCHAR(100)  NOT NULL,              -- NOT NULL means this column can never be empty
  email       VARCHAR(200)  NOT NULL,
  message     TEXT          NOT NULL,              -- TEXT holds long writing
  received_at TIMESTAMPTZ   NOT NULL DEFAULT NOW() -- filled in with the current date and time automatically
);
