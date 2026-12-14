import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const COOKIE = "tt_admin";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error("JWT_SECRET must be set in .env (at least 16 characters).");
  return s;
}

export function assertAuthConfigured() {
  secret();
}

export function setSession(res: Response, admin: { id: number; email: string; name: string }) {
  const token = jwt.sign(admin, secret(), { expiresIn: "7d" });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_MS,
  });
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE);
}

function readCookie(req: Request, name: string) {
  const header = req.headers.cookie ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function currentAdmin(req: Request) {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  try {
    return jwt.verify(token, secret()) as { id: number; email: string; name: string };
  } catch {
    return null;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const admin = currentAdmin(req);
  if (!admin) return res.status(401).json({ error: "Not signed in" });
  res.locals.admin = admin;
  next();
}

// Tiny in-memory limiter (per IP) — enough for a single local/Node server.
export function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return res.status(429).json({ error: "Too many attempts. Try again later." });
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
