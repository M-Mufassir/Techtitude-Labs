import { query } from "./db.js";

// Columns added to `projects` for unified customer info, company logo, review sync, and project cost tracking.
// Legacy rows default `show_in_clients` to 0 so older portfolio entries without logos don't flood the client strip;
// new projects created in the dashboard default to 1 (and uploading a logo enables it automatically).
const PROJECT_MIGRATIONS: [string, string][] = [
  ["url", "TEXT NOT NULL DEFAULT ''"],
  ["company_logo", "TEXT NOT NULL DEFAULT ''"],
  ["customer_name", "TEXT NOT NULL DEFAULT ''"],
  ["customer_role", "TEXT NOT NULL DEFAULT ''"],
  ["customer_image", "TEXT NOT NULL DEFAULT ''"],
  ["customer_email", "TEXT NOT NULL DEFAULT ''"],
  ["customer_phone", "TEXT NOT NULL DEFAULT ''"],
  ["customer_address", "TEXT NOT NULL DEFAULT ''"],
  ["review_text", "TEXT NOT NULL DEFAULT ''"],
  ["review_rating", "INTEGER NOT NULL DEFAULT 5"],
  ["project_status", "TEXT NOT NULL DEFAULT 'Completed'"],
  ["show_in_portfolio", "INTEGER NOT NULL DEFAULT 1"],
  ["show_in_clients", "INTEGER NOT NULL DEFAULT 0"],
  ["show_in_reviews", "INTEGER NOT NULL DEFAULT 1"],
  ["currency", "TEXT NOT NULL DEFAULT 'LKR'"],
  ["project_cost", "REAL NOT NULL DEFAULT 0"],
  ["domain_name", "TEXT NOT NULL DEFAULT ''"],
  ["domain_cost", "REAL NOT NULL DEFAULT 0"],
  ["hosting_cost", "REAL NOT NULL DEFAULT 0"],
  ["other_cost", "REAL NOT NULL DEFAULT 0"],
  ["initial_payment", "REAL NOT NULL DEFAULT 0"],
  ["payments", "TEXT NOT NULL DEFAULT '[]'"],
  ["balance", "REAL NOT NULL DEFAULT 0"],
  ["cost_notes", "TEXT NOT NULL DEFAULT ''"],
];

const CREATE_INVOICES_SQL = `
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
)`;

const CREATE_INVOICES_INDEX_SQL =
  "CREATE INDEX IF NOT EXISTS idx_invoices_project ON invoices (project_id, created_at DESC)";

async function runMigrations() {
  const { rows: workshopCols } = await query("PRAGMA table_info(workshops)");
  if (workshopCols.length > 0 && !workshopCols.some((c) => c.name === "time_text")) {
    await query("ALTER TABLE workshops ADD COLUMN time_text TEXT NOT NULL DEFAULT ''");
  }

  const { rows: projectCols } = await query("PRAGMA table_info(projects)");
  if (projectCols.length > 0) {
    const existing = new Set(projectCols.map((c) => String(c.name)));
    for (const [col, def] of PROJECT_MIGRATIONS) {
      if (!existing.has(col)) {
        await query(`ALTER TABLE projects ADD COLUMN ${col} ${def}`);
      }
    }
  }

  await query(CREATE_INVOICES_SQL);
  await query(CREATE_INVOICES_INDEX_SQL);
}

let ready: Promise<void> | null = null;

/** Idempotently migrates the database once per server process so Vercel deploys never hit missing columns/tables. */
export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = runMigrations().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}
