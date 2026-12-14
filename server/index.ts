import "dotenv/config";
import bcrypt from "bcryptjs";
import express, { type NextFunction, type Request, type Response } from "express";
import contactHandler from "../api/contact.js";
import { BLOCKS, isBlockKey, validBlockShape } from "./blocks.js";
import { assertAuthConfigured, clearSession, currentAdmin, rateLimit, requireAdmin, setSession } from "./auth.js";
import { query } from "./db.js";
import { publicFaqs, publicProjects, publicTeam, publicTestimonials, publicWorkshops } from "./public.js";
import * as repo from "./repo.js";
import { deleteMedia, listMedia, saveMedia, serveMedia, storageInfo, upload } from "./uploads.js";

assertAuthConfigured();

const app = express();
app.set("trust proxy", 1);
// Admin saves whole page sections as JSON, so they get a larger body limit than public requests.
const smallJson = express.json({ limit: "100kb" });
const bigJson = express.json({ limit: "2mb" });
app.use((req, res, next) => (req.path.startsWith("/api/admin") ? bigJson : smallJson)(req, res, next));

// Uploaded images/videos, read from the database.
app.get("/uploads/:name", serveMedia);

const api = express.Router();

// ---------- Public content ----------
api.get("/health", async (_req, res) => {
  await query("SELECT 1");
  res.json({ ok: true });
});

api.get("/workshops", async (_req, res) => res.json(publicWorkshops(await repo.list(repo.resources.workshops, { onlyPublished: true }))));
api.get("/testimonials", async (_req, res) => res.json(publicTestimonials(await repo.list(repo.resources.testimonials, { onlyPublished: true }))));
api.get("/projects", async (_req, res) => res.json(publicProjects(await repo.list(repo.resources.projects, { onlyPublished: true }))));
api.get("/team", async (_req, res) => res.json(publicTeam(await repo.list(repo.resources.team, { onlyPublished: true }))));
api.get("/faqs", async (_req, res) => res.json(publicFaqs(await repo.list(repo.resources.faqs, { onlyPublished: true }))));

// All admin-edited page sections in one request (the site fetches this once on load).
api.get("/content", async (_req, res) => res.json(await repo.getAllBlocks()));

// ---------- Contact form: save first, then email ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

api.post("/contact", rateLimit(10, 10 * 60 * 1000), async (req, res) => {
  const { subject, senderEmail, senderName, formType, formData, website } = req.body ?? {};

  // Honeypot: real users never fill the hidden "website" field.
  if (website) return res.json({ message: "Emails sent successfully!" });

  if (!subject || !senderEmail || !formData || typeof formData !== "object" || !["academy", "studio"].includes(formType)) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (!EMAIL_RE.test(String(senderEmail)) || String(subject).length > 255) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const id = await repo.addSubmission({
    formType,
    name: String(senderName ?? "").slice(0, 190),
    email: String(senderEmail).slice(0, 190),
    subject: String(subject),
    data: formData,
  });

  // The lead is already safe in the database; an email failure must not lose it or fail the form.
  const captured: { code: number } = { code: 200 };
  const fakeRes = {
    setHeader() {},
    status(code: number) {
      captured.code = code;
      return this;
    },
    json() {
      return this;
    },
    end() {
      return this;
    },
  };
  try {
    await contactHandler(req, fakeRes);
    if (captured.code === 200) await repo.markEmailSent(id);
    else console.warn(`Submission #${id} saved, but email failed (status ${captured.code}).`);
  } catch (e) {
    console.warn(`Submission #${id} saved, but email threw:`, e);
  }

  res.json({ message: "Received", id });
});

// ---------- Admin ----------
const admin = express.Router();
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

admin.post("/login", rateLimit(10, 15 * 60 * 1000), async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  const row = await repo.findAdminByEmail(email);
  // Compare even when the user doesn't exist so response time doesn't reveal valid emails.
  const ok = await bcrypt.compare(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) return res.status(401).json({ error: "Invalid email or password" });
  const me = { id: row.id as number, email: row.email as string, name: row.name as string };
  setSession(res, me);
  res.json(me);
});

admin.post("/logout", (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

admin.get("/me", (req, res) => {
  const me = currentAdmin(req);
  if (!me) return res.status(401).json({ error: "Not signed in" });
  res.json({ id: me.id, email: me.email, name: me.name });
});

admin.use(requireAdmin);

const idParam = (req: Request) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new repo.ValidationError("Invalid id");
  return id;
};

// Inbox
admin.get("/submissions", async (_req, res) => res.json(await repo.listSubmissions()));
admin.patch("/submissions/:id", async (req, res) => {
  const found = await repo.setSubmissionStatus(idParam(req), String(req.body?.status ?? ""));
  if (!found) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});
admin.delete("/submissions/:id", async (req, res) => {
  if (!(await repo.deleteSubmission(idParam(req)))) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

// Page sections (blocks)
const blockKey = (req: Request) => {
  const key = String(req.params.key);
  if (!isBlockKey(key)) throw new repo.ValidationError("Unknown section");
  return key;
};
admin.get("/blocks/:key", async (req, res) => res.json({ data: await repo.getBlock(blockKey(req)) }));
admin.put("/blocks/:key", async (req, res) => {
  const key = blockKey(req);
  const data = req.body?.data;
  if (!validBlockShape(key, data)) {
    throw new repo.ValidationError(`This section must be a ${BLOCKS[key] === "list" ? "list" : "single object"}`);
  }
  await repo.setBlock(key, data);
  res.json({ data });
});
// "Reset to default": removing the stored block makes the site fall back to its built-in content.
admin.delete("/blocks/:key", async (req, res) => {
  await repo.deleteBlock(blockKey(req));
  res.json({ ok: true });
});

// Media library
admin.get("/media", async (_req, res) => res.json(await listMedia()));
admin.get("/storage", async (_req, res) => res.json(await storageInfo()));
admin.post("/upload", (req, res, next) => {
  upload.array("files", 10)(req, res, async (err: unknown) => {
    if (err) {
      const e = err as { code?: string; message?: string };
      return next(new repo.ValidationError(e.code === "LIMIT_FILE_SIZE" ? "File is too large (max 50 MB)." : (e.message ?? "Upload failed")));
    }
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) return next(new repo.ValidationError("No file received"));
    try {
      const saved = [];
      for (const f of files) saved.push(await saveMedia(f));
      res.status(201).json(saved);
    } catch (e) {
      next(e);
    }
  });
});
admin.delete("/media/:name", async (req, res) => {
  if (!(await deleteMedia(String(req.params.name)))) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

// Content resources (workshops, testimonials, projects, team, faqs)
function resourceFor(req: Request) {
  const name = String(req.params.resource);
  return Object.hasOwn(repo.resources, name) ? repo.resources[name as repo.ResourceName] : null;
}

admin.get("/:resource", async (req, res) => {
  const r = resourceFor(req);
  if (!r) return res.status(404).json({ error: "Unknown resource" });
  res.json(await repo.list(r));
});
admin.post("/:resource", async (req, res) => {
  const r = resourceFor(req);
  if (!r) return res.status(404).json({ error: "Unknown resource" });
  res.status(201).json(await repo.create(r, req.body ?? {}));
});
admin.put("/:resource/:id", async (req, res) => {
  const r = resourceFor(req);
  if (!r) return res.status(404).json({ error: "Unknown resource" });
  const row = await repo.update(r, idParam(req), req.body ?? {});
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});
admin.delete("/:resource/:id", async (req, res) => {
  const r = resourceFor(req);
  if (!r) return res.status(404).json({ error: "Unknown resource" });
  if (!(await repo.remove(r, idParam(req)))) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
});

api.use("/admin", admin);
app.use("/api", api);

// ---------- Errors ----------
// Express recognises error handlers by their four parameters, so `_next` must stay.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const e = err as { code?: string; type?: string };
  if (err instanceof repo.ValidationError) return res.status(400).json({ error: err.message });
  if (err instanceof Error && err.message.includes("UNIQUE constraint failed")) return res.status(409).json({ error: "That value already exists (it must be unique)." });
  if (e?.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

const port = Number(process.env.API_PORT ?? 4000);
// Vercel runs the app as a function (api/server.ts), so only a local run opens a port.
if (!process.env.VERCEL) app.listen(port, () => console.log(`API listening on http://localhost:${port}`));

export default app;
