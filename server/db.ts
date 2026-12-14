import "dotenv/config";
import { createClient, type InArgs } from "@libsql/client";

// The only file that knows how to open a connection; repo.ts holds the SQL.
const url = process.env.TURSO_DATABASE_URL?.trim();
if (!url && process.env.NODE_ENV === "production") throw new Error("TURSO_DATABASE_URL must be set.");
if (!url) console.warn("TURSO_DATABASE_URL is empty in .env: using the local file local.db instead of Turso.");

export const client = createClient({
  url: url || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
});

export const usingTurso = Boolean(url);

// Rows come back as plain objects keyed by column name.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;

export async function query(sql: string, args: InArgs = []) {
  const result = await client.execute({ sql, args });
  return {
    rows: result.rows.map((r): Row => ({ ...r })),
    changes: result.rowsAffected,
    insertId: Number(result.lastInsertRowid ?? 0),
  };
}
