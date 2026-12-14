-- Techtitude Labs schema (Turso / SQLite)
-- Dates are stored as local Sri Lanka time text ("YYYY-MM-DD HH:MM:SS"): the site shows
-- them as written, with no timezone conversion. SQLite's own clock is UTC, hence +5:30.

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE TABLE IF NOT EXISTS workshops (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  title             TEXT NOT NULL,
  description       TEXT NOT NULL,
  starts_at         TEXT NOT NULL,
  ends_at           TEXT NULL,
  -- Shown only while starts_at is empty, e.g. '9:00 AM - 12:00 PM'
  time_text         TEXT NOT NULL DEFAULT '',
  location          TEXT NOT NULL DEFAULT '',
  instructor        TEXT NOT NULL DEFAULT '',
  capacity          INTEGER NOT NULL DEFAULT 0,
  tag               TEXT NOT NULL DEFAULT '',
  registration_link TEXT NOT NULL DEFAULT '',
  poster_url        TEXT NOT NULL DEFAULT '',
  -- 'Auto' = derived from the date; otherwise a manual override (e.g. 'Waitlist', 'Closed')
  status            TEXT NOT NULL DEFAULT 'Auto',
  published         INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE TRIGGER IF NOT EXISTS workshops_touch AFTER UPDATE ON workshops
BEGIN
  UPDATE workshops SET updated_at = datetime('now', '+5 hours', '+30 minutes') WHERE id = NEW.id;
END;

CREATE TABLE IF NOT EXISTS testimonials (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  text       TEXT NOT NULL,
  image_url  TEXT NOT NULL DEFAULT '',
  name       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT '',
  -- which part of the site shows the review: 'academy' or 'studio' (Development)
  side       TEXT NOT NULL DEFAULT 'academy',
  sort_order INTEGER NOT NULL DEFAULT 0,
  published  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

-- `slug` is the id the frontend uses to look up screenshots (see proofLedgerImages).
CREATE TABLE IF NOT EXISTS projects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  client      TEXT NOT NULL DEFAULT '',
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT '',
  url         TEXT NOT NULL DEFAULT '',
  metrics     TEXT NOT NULL,
  stack       TEXT NOT NULL,
  images      TEXT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  published   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE TABLE IF NOT EXISTS team_members (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL,
  qualification TEXT NOT NULL DEFAULT '',
  linkedin      TEXT NOT NULL DEFAULT '',
  photo_url     TEXT NOT NULL DEFAULT '',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  published     INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS faqs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  question   TEXT NOT NULL,
  answer     TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  published  INTEGER NOT NULL DEFAULT 1
);

-- Every contact / enrollment form submission lands here first, then the email goes out.
CREATE TABLE IF NOT EXISTS submissions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  form_type  TEXT NOT NULL,
  name       TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL,
  subject    TEXT NOT NULL DEFAULT '',
  data       TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'New',
  email_sent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions (status, created_at);

-- Editable page sections that are lists/objects of text + images (see server/blocks.ts for the keys).
CREATE TABLE IF NOT EXISTS content_blocks (
  block_key  TEXT PRIMARY KEY,
  data       TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

-- Uploaded photos and videos. The file itself is in media_chunks, in 1 MB pieces.
CREATE TABLE IF NOT EXISTS media (
  name       TEXT PRIMARY KEY,
  mime       TEXT NOT NULL,
  size       INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE TABLE IF NOT EXISTS media_chunks (
  name TEXT NOT NULL,
  seq  INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (name, seq)
);
