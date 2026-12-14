import type { InArgs } from "@libsql/client";
import { query, type Row } from "./db.js";

export type FieldType = "string" | "text" | "int" | "bool" | "datetime" | "json";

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
    orderBy: "sort_order ASC, id ASC",
    fields: {
      slug: { type: "string", required: true },
      client: { type: "string" },
      title: { type: "string", required: true },
      description: { type: "text", required: true },
      category: { type: "string" },
      url: { type: "string" },
      metrics: { type: "json", required: true },
      stack: { type: "json", required: true },
      images: { type: "json" },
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

// JSON columns are stored as text.
function parseJsonColumns(res: Resource, row: Row) {
  for (const [name, f] of Object.entries(res.fields)) {
    if (f.type === "json" && typeof row[name] === "string") row[name] = JSON.parse(row[name]);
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
  const cols = Object.keys(data);
  const r = await query(
    `INSERT INTO ${res.table} (${cols.join(", ")}) VALUES (${cols.map((c) => `:${c}`).join(", ")})`,
    data as InArgs,
  );
  return get(res, r.insertId);
}

export async function update(res: Resource, id: number, body: Record<string, unknown>) {
  const data = clean(res, body, true);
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
