// Uploaded photos and videos are stored in the database, so they stay with the rest of the content.
import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import multer from "multer";
import { query } from "./db.js";

// The extension is chosen by us from the checked mime type, never taken from the client's file name.
const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (EXT[file.mimetype]) cb(null, true);
    else cb(new Error("Only JPG, PNG, WebP, GIF, AVIF images or MP4/WebM video are allowed."));
  },
});

// A file is split into pieces so that no single database request gets too large.
const CHUNK = 1024 * 1024;

export async function saveMedia(file: { mimetype: string; buffer: Buffer }) {
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}${EXT[file.mimetype]}`;
  const size = file.buffer.length;
  try {
    for (let seq = 0; seq * CHUNK < size; seq++) {
      await query("INSERT INTO media_chunks (name, seq, data) VALUES (?, ?, ?)", [name, seq, file.buffer.subarray(seq * CHUNK, (seq + 1) * CHUNK)]);
    }
    // Added last, so a half-saved file is never listed or served.
    await query("INSERT INTO media (name, mime, size) VALUES (?, ?, ?)", [name, file.mimetype, size]);
  } catch (e) {
    await query("DELETE FROM media_chunks WHERE name = ?", [name]);
    throw e;
  }
  return { name, url: `/uploads/${name}`, size };
}

export async function listMedia() {
  // created_at is Sri Lanka time, like the rest of the database.
  const { rows } = await query("SELECT name, mime, size, created_at FROM media ORDER BY created_at DESC, name DESC");
  return rows.map((r) => ({
    name: r.name as string,
    url: `/uploads/${r.name}`,
    size: Number(r.size),
    uploadedAt: r.created_at as string,
    video: String(r.mime).startsWith("video/"),
  }));
}

export async function deleteMedia(name: string) {
  const { changes } = await query("DELETE FROM media WHERE name = ?", [name]);
  await query("DELETE FROM media_chunks WHERE name = ?", [name]);
  return changes > 0;
}

/** GET /uploads/:name. Supports byte ranges, which video players need. */
export async function serveMedia(req: Request, res: Response) {
  const name = String(req.params.name);
  const { rows } = await query("SELECT mime, size FROM media WHERE name = ?", [name]);
  if (!rows.length) return res.status(404).end();
  const size = Number(rows[0].size);

  let start = 0;
  let end = size - 1;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) return res.status(416).set("Content-Range", `bytes */${size}`).end();
    res.status(206).set("Content-Range", `bytes ${start}-${end}/${size}`);
  }

  res.set({
    "Content-Type": rows[0].mime as string,
    "Content-Length": String(end - start + 1),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=2592000, immutable",
    // Stops a mislabelled file from ever being treated as HTML/JS.
    "X-Content-Type-Options": "nosniff",
  });
  if (req.method === "HEAD") return res.end();

  for (let seq = Math.floor(start / CHUNK); seq * CHUNK <= end && !res.destroyed; seq++) {
    const piece = await query("SELECT data FROM media_chunks WHERE name = ? AND seq = ?", [name, seq]);
    const data = Buffer.from(piece.rows[0].data as ArrayBuffer);
    res.write(data.subarray(Math.max(0, start - seq * CHUNK), end - seq * CHUNK + 1));
  }
  res.end();
}

// Turso's free plan. Change this if the plan changes.
const LIMIT_BYTES = 5 * 1024 ** 3;

/** Numbers for the dashboard's Storage screen. */
export async function storageInfo() {
  const { rows } = await query(`SELECT
    (SELECT COUNT(*) FROM media) AS files,
    (SELECT COALESCE(SUM(size), 0) FROM media) AS bytes,
    (SELECT page_count * page_size FROM pragma_page_count(), pragma_page_size()) AS used,
    (SELECT COUNT(*) FROM submissions) AS submissions,
    (SELECT COUNT(*) FROM testimonials) AS testimonials,
    (SELECT COUNT(*) FROM workshops) AS workshops,
    (SELECT COUNT(*) FROM projects) AS projects,
    (SELECT COUNT(*) FROM invoices) AS invoices,
    (SELECT COUNT(*) FROM team_members) AS team,
    (SELECT COUNT(*) FROM faqs) AS faqs,
    (SELECT COUNT(*) FROM content_blocks) AS sections`);
  return { ...Object.fromEntries(Object.entries(rows[0]).map(([k, v]) => [k, Number(v)])), limit: LIMIT_BYTES };
}
