import type { InArgs } from "@libsql/client";
import { query, type Row } from "./db.js";

export type FieldType = "string" | "text" | "int" | "float" | "bool" | "datetime" | "json";

export interface Resource {
  table: string;
  fields: Record<string, { type: FieldType; required?: boolean }>;
  orderBy: string;
}

export const resources = {
  workshops: {
    table: "workshops",
    orderBy: "starts_at DESC",
    fields: {
      title: { type: "string", required: true },
      description: { type: "text", required: true },
      starts_at: { type: "datetime" },
      ends_at: { type: "datetime" },
      time_text: { type: "string" },
      location: { type: "string" },
      instructor: { type: "string" },
      capacity: { type: "int" },
      tag: { type: "string" },
      registration_link: { type: "string" },
      poster_url: { type: "string" },
      status: { type: "string" },
      published: { type: "bool" },
    },
  },
  testimonials: {
    table: "testimonials",
    orderBy: "sort_order ASC, id ASC",
    fields: {
      text: { type: "text", required: true },
      image_url: { type: "string" },
      name: { type: "string", required: true },
      role: { type: "string" },
      side: { type: "string" },
      sort_order: { type: "int" },
      published: { type: "bool" },
    },
  },
  projects: {
    table: "projects",
    orderBy: "sort_order ASC, id DESC",
    fields: {
      slug: { type: "string" },
      client: { type: "string" },
      title: { type: "string", required: true },
      description: { type: "text" },
      category: { type: "string" },
      url: { type: "string" },
      metrics: { type: "json" },
      stack: { type: "json" },
      images: { type: "json" },
      company_logo: { type: "string" },
      customer_name: { type: "string" },
      customer_role: { type: "string" },
      customer_image: { type: "string" },
      customer_email: { type: "string" },
      customer_phone: { type: "string" },
      customer_address: { type: "text" },
      review_text: { type: "text" },
      review_rating: { type: "int" },
      project_status: { type: "string" },
      show_in_portfolio: { type: "bool" },
      show_in_clients: { type: "bool" },
      show_in_reviews: { type: "bool" },
      currency: { type: "string" },
      project_cost: { type: "float" },
      domain_name: { type: "string" },
      domain_cost: { type: "float" },
      hosting_cost: { type: "float" },
      other_cost: { type: "float" },
      initial_payment: { type: "float" },
      payments: { type: "json" },
      balance: { type: "float" },
      cost_notes: { type: "text" },
      sort_order: { type: "int" },
      published: { type: "bool" },
    },
  },
  team: {
    table: "team_members",
    orderBy: "sort_order ASC, id ASC",
    fields: {
      name: { type: "string", required: true },
      role: { type: "string", required: true },
      qualification: { type: "string" },
      linkedin: { type: "string" },
      photo_url: { type: "string" },
      sort_order: { type: "int" },
      published: { type: "bool" },
    },
  },
  faqs: {
    table: "faqs",
    orderBy: "sort_order ASC, id ASC",
    fields: {
      question: { type: "string", required: true },
      answer: { type: "text", required: true },
      sort_order: { type: "int" },
      published: { type: "bool" },
    },
  },
} satisfies Record<string, Resource>;

export type ResourceName = keyof typeof resources;

export class ValidationError extends Error {}

const round2 = (n: number) => Math.round(n * 100) / 100;

function todayColombo() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Colombo" }).slice(0, 10);
}

// JSON columns are stored as text.
function parseJsonColumns(res: Resource, row: Row) {
  for (const [name, f] of Object.entries(res.fields)) {
    if (f.type === "json" && typeof row[name] === "string") {
      try {
        row[name] = JSON.parse(row[name]);
      } catch {
        row[name] = [];
      }
    }
  }
  return row;
}

function coerce(name: string, type: FieldType, value: unknown): unknown {
  switch (type) {
    case "string":
    case "text":
      return String(value ?? "").trim();
    case "int": {
      const n = Number(value ?? 0);
      if (!Number.isFinite(n)) throw new ValidationError(`${name} must be a number`);
      return Math.trunc(n);
    }
    case "float": {
      const n = Number(value === "" || value === null || value === undefined ? 0 : value);
      if (!Number.isFinite(n)) throw new ValidationError(`${name} must be a number`);
      return round2(n);
    }
    case "bool":
      return value === true || value === 1 || value === "1" || value === "true" ? 1 : 0;
    case "datetime": {
      if (value === null || value === undefined || value === "") return null;
      const m = String(value).match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2}))?/);
      if (!m) throw new ValidationError(`${name} must be a date and time`);
      return `${m[1]} ${m[2]}:${m[3] ?? "00"}`;
    }
    case "json": {
      const v = typeof value === "string" ? JSON.parse(value) : value;
      if (!Array.isArray(v)) throw new ValidationError(`${name} must be a list`);
      return JSON.stringify(v);
    }
  }
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "project";
}

async function uniqueProjectSlug(base: string, ignoreId?: number) {
  const root = slugify(base);
  for (let i = 0; i < 100; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const { rows } = await query(
      ignoreId ? "SELECT id FROM projects WHERE slug = ? AND id != ?" : "SELECT id FROM projects WHERE slug = ?",
      ignoreId ? [candidate, ignoreId] : [candidate],
    );
    if (!rows.length) return candidate;
  }
  return `${root}-${Date.now()}`;
}

const PROJECT_FINANCIAL_KEYS = ["project_cost", "domain_cost", "hosting_cost", "other_cost", "initial_payment", "payments"] as const;

export function computeProjectBalance(row: Record<string, unknown>) {
  const total =
    Number(row.project_cost || 0) +
    Number(row.domain_cost || 0) +
    Number(row.hosting_cost || 0) +
    Number(row.other_cost || 0);
  let payments: unknown[] = [];
  if (Array.isArray(row.payments)) payments = row.payments;
  else if (typeof row.payments === "string" && row.payments) {
    try {
      const parsed = JSON.parse(row.payments);
      if (Array.isArray(parsed)) payments = parsed;
    } catch {
      payments = [];
    }
  }
  const extraPaid = payments.reduce<number>((sum, item) => sum + Math.max(0, Number((item as Record<string, unknown>)?.amount || 0)), 0);
  const paid = Math.max(0, Number(row.initial_payment || 0)) + extraPaid;
  return Math.max(0, round2(total - paid));
}

// Keep only known columns, coerce types, enforce required fields. `partial` is for updates.
function clean(res: Resource, body: Record<string, unknown>, partial: boolean) {
  const out: Record<string, unknown> = {};
  for (const [name, f] of Object.entries(res.fields)) {
    if (!(name in body)) {
      if (!partial && f.required) throw new ValidationError(`${name} is required`);
      if (!partial && f.type === "json") out[name] = "[]";
      continue;
    }
    let value: unknown;
    try {
      value = coerce(name, f.type, body[name]);
    } catch (e) {
      throw e instanceof ValidationError ? e : new ValidationError(`${name} is invalid`);
    }
    if (name === "starts_at" && value === null) value = ""; // no date announced yet
    if (f.required && (value === "" || value === null)) throw new ValidationError(`${name} is required`);
    out[name] = value;
  }
  return out;
}

export async function list(res: Resource, opts: { onlyPublished?: boolean } = {}) {
  const where = opts.onlyPublished ? "WHERE published = 1" : "";
  const { rows } = await query(`SELECT * FROM ${res.table} ${where} ORDER BY ${res.orderBy}`);
  return rows.map((r) => parseJsonColumns(res, r));
}

export async function get(res: Resource, id: number) {
  const { rows } = await query(`SELECT * FROM ${res.table} WHERE id = ?`, [id]);
  return rows[0] ? parseJsonColumns(res, rows[0]) : null;
}

export async function create(res: Resource, body: Record<string, unknown>) {
  const data = clean(res, body, false);
  if (res.table === "projects") {
    const rawSlug = String(data.slug ?? "").trim();
    data.slug = await uniqueProjectSlug(rawSlug || String(data.title ?? "project"));
    if ("review_rating" in data) {
      data.review_rating = Math.min(5, Math.max(1, Number(data.review_rating) || 5));
    }
    data.balance = computeProjectBalance(data);
  }
  const cols = Object.keys(data);
  const r = await query(
    `INSERT INTO ${res.table} (${cols.join(", ")}) VALUES (${cols.map((c) => `:${c}`).join(", ")})`,
    data as InArgs,
  );
  return get(res, r.insertId);
}

export async function update(res: Resource, id: number, body: Record<string, unknown>) {
  const data = clean(res, body, true);
  if (res.table === "projects") {
    const existing = await get(res, id);
    if (!existing) return null;
    if ("slug" in data) {
      const rawSlug = String(data.slug ?? "").trim();
      data.slug = rawSlug ? slugify(rawSlug) : existing.slug;
    }
    if ("review_rating" in data) {
      data.review_rating = Math.min(5, Math.max(1, Number(data.review_rating) || 5));
    }
    if (PROJECT_FINANCIAL_KEYS.some((k) => k in data)) {
      data.balance = computeProjectBalance({ ...existing, ...data });
    }
  }
  const cols = Object.keys(data);
  if (cols.length) {
    await query(`UPDATE ${res.table} SET ${cols.map((c) => `${c} = :${c}`).join(", ")} WHERE id = :id`, { ...data, id } as InArgs);
  }
  return get(res, id);
}

export async function remove(res: Resource, id: number) {
  const r = await query(`DELETE FROM ${res.table} WHERE id = ?`, [id]);
  return r.changes > 0;
}

// ---- invoices ----
export const INVOICE_STATUSES = ["Draft", "Unpaid", "Partial", "Paid", "Overdue", "Cancelled"] as const;

export interface InvoiceItemInput {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

function parseInvoiceRow(row: Row) {
  let items: InvoiceItemInput[] = [];
  if (typeof row.items === "string") {
    try {
      const parsed = JSON.parse(row.items);
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [];
    }
  } else if (Array.isArray(row.items)) {
    items = row.items as InvoiceItemInput[];
  }
  return { ...row, items };
}

function normalizeInvoiceItems(raw: unknown): InvoiceItemInput[] {
  const listVal = typeof raw === "string" ? JSON.parse(raw || "[]") : raw;
  if (!Array.isArray(listVal)) throw new ValidationError("Invoice items must be a list");
  return listVal
    .map((entry) => {
      const e = (entry ?? {}) as Record<string, unknown>;
      const description = String(e.description ?? "").trim();
      const quantity = Math.max(0, round2(Number(e.quantity ?? 1) || 0));
      const unit_price = Math.max(0, round2(Number(e.unit_price ?? 0) || 0));
      const amount = round2(quantity * unit_price);
      return { description, quantity, unit_price, amount };
    })
    .filter((item) => item.description || item.amount > 0);
}

export async function nextInvoiceNumber() {
  const year = todayColombo().slice(0, 4);
  const prefix = `INV-${year}-`;
  const { rows } = await query("SELECT invoice_number FROM invoices WHERE invoice_number LIKE ?", [`${prefix}%`]);
  let max = 0;
  for (const r of rows) {
    const m = String(r.invoice_number ?? "").match(/^INV-\d{4}-(\d+)$/i);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

export async function listInvoices(projectId?: number) {
  const { rows } = projectId
    ? await query("SELECT * FROM invoices WHERE project_id = ? ORDER BY issue_date DESC, id DESC", [projectId])
    : await query("SELECT * FROM invoices ORDER BY issue_date DESC, id DESC LIMIT 500");
  return rows.map(parseInvoiceRow);
}

export async function getInvoice(id: number) {
  const { rows } = await query("SELECT * FROM invoices WHERE id = ?", [id]);
  return rows[0] ? parseInvoiceRow(rows[0]) : null;
}

async function prepareInvoicePayload(body: Record<string, unknown>, existing?: Row) {
  const base = existing ?? {};
  const rawProjectId = "project_id" in body ? body.project_id : base.project_id;
  const project_id =
    rawProjectId === null || rawProjectId === undefined || rawProjectId === "" ? null : Math.trunc(Number(rawProjectId));
  if (project_id !== null && (!Number.isInteger(project_id) || project_id < 1)) {
    throw new ValidationError("Invalid project_id");
  }

  let invoice_number = String("invoice_number" in body ? (body.invoice_number ?? "") : (base.invoice_number ?? "")).trim();
  if (!invoice_number) invoice_number = await nextInvoiceNumber();

  const issue_date = String("issue_date" in body ? (body.issue_date ?? "") : (base.issue_date ?? "")).trim() || todayColombo();
  const due_date = String("due_date" in body ? (body.due_date ?? "") : (base.due_date ?? "")).trim();
  const currency = String("currency" in body ? (body.currency ?? "") : (base.currency ?? "")).trim() || "LKR";

  const items = normalizeInvoiceItems("items" in body ? body.items : (base.items ?? []));
  const subtotal = round2(items.reduce((sum, item) => sum + item.amount, 0));
  const discount = Math.max(0, round2(Number("discount" in body ? (body.discount ?? 0) : (base.discount ?? 0)) || 0));
  const tax_rate = Math.max(0, round2(Number("tax_rate" in body ? (body.tax_rate ?? 0) : (base.tax_rate ?? 0)) || 0));
  const taxable = Math.max(0, round2(subtotal - discount));
  const tax_amount = round2(taxable * (tax_rate / 100));
  const total_amount = round2(taxable + tax_amount);
  const amount_paid = Math.max(0, round2(Number("amount_paid" in body ? (body.amount_paid ?? 0) : (base.amount_paid ?? 0)) || 0));
  const balance_due = Math.max(0, round2(total_amount - amount_paid));

  let status = String("status" in body ? (body.status ?? "") : (base.status ?? "")).trim();
  if (!status) {
    if (total_amount > 0 && balance_due <= 0) status = "Paid";
    else if (amount_paid > 0) status = "Partial";
    else status = "Unpaid";
  }
  if (!(INVOICE_STATUSES as readonly string[]).includes(status)) {
    throw new ValidationError("Invalid invoice status");
  }

  const str = (key: string, fallback = "") => String(key in body ? (body[key] ?? "") : (base[key] ?? fallback)).trim();

  return {
    project_id,
    invoice_number,
    issue_date,
    due_date,
    status,
    currency,
    project_title: str("project_title"),
    company_name: str("company_name", "Techtitude Labs"),
    company_tagline: str("company_tagline", "Software Development & Digital Solutions"),
    company_email: str("company_email"),
    company_phone: str("company_phone"),
    company_address: str("company_address"),
    company_website: str("company_website"),
    company_bank_details: str("company_bank_details"),
    customer_name: str("customer_name"),
    customer_company: str("customer_company"),
    customer_email: str("customer_email"),
    customer_phone: str("customer_phone"),
    customer_address: str("customer_address"),
    items: JSON.stringify(items),
    subtotal,
    discount,
    tax_rate,
    tax_amount,
    total_amount,
    amount_paid,
    balance_due,
    payment_method: str("payment_method"),
    notes: str("notes"),
    terms: str("terms"),
  };
}

export async function createInvoice(body: Record<string, unknown>) {
  const data = await prepareInvoicePayload(body);
  const cols = Object.keys(data);
  const r = await query(
    `INSERT INTO invoices (${cols.join(", ")}) VALUES (${cols.map((c) => `:${c}`).join(", ")})`,
    data as InArgs,
  );
  return getInvoice(r.insertId);
}

export async function updateInvoice(id: number, body: Record<string, unknown>) {
  const existing = await getInvoice(id);
  if (!existing) return null;
  const data = await prepareInvoicePayload(body, existing);
  const cols = Object.keys(data);
  await query(
    `UPDATE invoices SET ${cols.map((c) => `${c} = :${c}`).join(", ")}, updated_at = datetime('now', '+5 hours', '+30 minutes') WHERE id = :id`,
    { ...data, id } as InArgs,
  );
  return getInvoice(id);
}

export async function deleteInvoice(id: number) {
  const r = await query("DELETE FROM invoices WHERE id = ?", [id]);
  return r.changes > 0;
}

// ---- admins ----
export async function findAdminByEmail(email: string) {
  const { rows } = await query("SELECT * FROM admins WHERE email = ?", [email]);
  return rows[0] ?? null;
}

export async function upsertAdmin(email: string, name: string, passwordHash: string) {
  await query(
    "INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash",
    [email, name, passwordHash],
  );
}

// ---- submissions (inbox) ----
export const SUBMISSION_STATUSES = ["New", "Contacted", "Enrolled", "Closed"] as const;

export async function addSubmission(s: { formType: string; name: string; email: string; subject: string; data: unknown }) {
  const r = await query(
    "INSERT INTO submissions (form_type, name, email, subject, data) VALUES (?, ?, ?, ?, ?)",
    [s.formType, s.name, s.email, s.subject, JSON.stringify(s.data)],
  );
  return r.insertId;
}

export async function markEmailSent(id: number) {
  await query("UPDATE submissions SET email_sent = 1 WHERE id = ?", [id]);
}

export async function listSubmissions() {
  const { rows } = await query("SELECT * FROM submissions ORDER BY created_at DESC, id DESC LIMIT 500");
  return rows.map((r) => ({ ...r, data: typeof r.data === "string" ? JSON.parse(r.data) : r.data }));
}

export async function setSubmissionStatus(id: number, status: string) {
  if (!(SUBMISSION_STATUSES as readonly string[]).includes(status)) throw new ValidationError("Invalid status");
  const r = await query("UPDATE submissions SET status = ? WHERE id = ?", [status, id]);
  return r.changes > 0;
}

export async function deleteSubmission(id: number) {
  const r = await query("DELETE FROM submissions WHERE id = ?", [id]);
  return r.changes > 0;
}

// ---- content blocks ----
export async function getAllBlocks() {
  const { rows } = await query("SELECT block_key, data FROM content_blocks");
  return Object.fromEntries(rows.map((r) => [r.block_key as string, typeof r.data === "string" ? JSON.parse(r.data) : r.data]));
}

export async function getBlock(key: string) {
  const { rows } = await query("SELECT data FROM content_blocks WHERE block_key = ?", [key]);
  if (!rows[0]) return null;
  return typeof rows[0].data === "string" ? JSON.parse(rows[0].data) : rows[0].data;
}

export async function setBlock(key: string, data: unknown) {
  await query(
    "INSERT INTO content_blocks (block_key, data) VALUES (?, ?) ON CONFLICT(block_key) DO UPDATE SET data = excluded.data, updated_at = datetime('now', '+5 hours', '+30 minutes')",
    [key, JSON.stringify(data)],
  );
}

export async function deleteBlock(key: string) {
  await query("DELETE FROM content_blocks WHERE block_key = ?", [key]);
}
