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
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  slug              TEXT NOT NULL UNIQUE COLLATE NOCASE,
  client            TEXT NOT NULL DEFAULT '',
  title             TEXT NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  category          TEXT NOT NULL DEFAULT '',
  url               TEXT NOT NULL DEFAULT '',
  metrics           TEXT NOT NULL DEFAULT '[]',
  stack             TEXT NOT NULL DEFAULT '[]',
  images            TEXT NULL,
  company_logo      TEXT NOT NULL DEFAULT '',
  customer_name     TEXT NOT NULL DEFAULT '',
  customer_role     TEXT NOT NULL DEFAULT '',
  customer_image    TEXT NOT NULL DEFAULT '',
  customer_email    TEXT NOT NULL DEFAULT '',
  customer_phone    TEXT NOT NULL DEFAULT '',
  customer_address  TEXT NOT NULL DEFAULT '',
  review_text       TEXT NOT NULL DEFAULT '',
  review_rating     INTEGER NOT NULL DEFAULT 5,
  project_status    TEXT NOT NULL DEFAULT 'Completed',
  show_in_portfolio INTEGER NOT NULL DEFAULT 1,
  show_in_clients   INTEGER NOT NULL DEFAULT 1,
  show_in_reviews   INTEGER NOT NULL DEFAULT 1,
  currency          TEXT NOT NULL DEFAULT 'LKR',
  project_cost      REAL NOT NULL DEFAULT 0,
  domain_name       TEXT NOT NULL DEFAULT '',
  domain_cost       REAL NOT NULL DEFAULT 0,
  hosting_cost      REAL NOT NULL DEFAULT 0,
  other_cost        REAL NOT NULL DEFAULT 0,
  initial_payment   REAL NOT NULL DEFAULT 0,
  payments          TEXT NOT NULL DEFAULT '[]',
  balance           REAL NOT NULL DEFAULT 0,
  cost_notes        TEXT NOT NULL DEFAULT '',
  sort_order        INTEGER NOT NULL DEFAULT 0,
  published         INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE TABLE IF NOT EXISTS invoices (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id           INTEGER NULL REFERENCES projects(id) ON DELETE SET NULL,
  invoice_number       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  issue_date           TEXT NOT NULL,
  due_date             TEXT NOT NULL DEFAULT '',
  status               TEXT NOT NULL DEFAULT 'Unpaid',
  currency             TEXT NOT NULL DEFAULT 'LKR',
  project_title        TEXT NOT NULL DEFAULT '',
  company_name         TEXT NOT NULL DEFAULT 'Techtitude Labs',
  company_tagline      TEXT NOT NULL DEFAULT 'Software Development & Digital Solutions',
  company_email        TEXT NOT NULL DEFAULT '',
  company_phone        TEXT NOT NULL DEFAULT '',
  company_address      TEXT NOT NULL DEFAULT '',
  company_website      TEXT NOT NULL DEFAULT '',
  company_bank_details TEXT NOT NULL DEFAULT '',
  customer_name        TEXT NOT NULL DEFAULT '',
  customer_company     TEXT NOT NULL DEFAULT '',
  customer_email       TEXT NOT NULL DEFAULT '',
  customer_phone       TEXT NOT NULL DEFAULT '',
  customer_address     TEXT NOT NULL DEFAULT '',
  items                TEXT NOT NULL DEFAULT '[]',
  subtotal             REAL NOT NULL DEFAULT 0,
  discount             REAL NOT NULL DEFAULT 0,
  tax_rate             REAL NOT NULL DEFAULT 0,
  tax_amount           REAL NOT NULL DEFAULT 0,
  total_amount         REAL NOT NULL DEFAULT 0,
  amount_paid          REAL NOT NULL DEFAULT 0,
  balance_due          REAL NOT NULL DEFAULT 0,
  payment_method       TEXT NOT NULL DEFAULT '',
  notes                TEXT NOT NULL DEFAULT '',
  terms                TEXT NOT NULL DEFAULT '',
  created_at           TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes')),
  updated_at           TEXT NOT NULL DEFAULT (datetime('now', '+5 hours', '+30 minutes'))
);

CREATE INDEX IF NOT EXISTS idx_invoices_project ON invoices (project_id, created_at DESC);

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
