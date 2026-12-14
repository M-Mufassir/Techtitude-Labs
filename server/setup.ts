// One-time (and safe to re-run) setup: creates the tables, creates/updates the
// admin login from .env, and copies the current src/data/content.ts into empty tables.
//   npm run db:setup
import "dotenv/config";
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import {
  coursesFAQs,
  projects,
  teamMembersContent,
  testimonials,
  workshops,
} from "../src/data/content.js";
import { client, query, usingTurso } from "./db.js";
import * as repo from "./repo.js";

async function createTables() {
  await client.executeMultiple(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  // Databases made before this column existed.
  const { rows } = await query("PRAGMA table_info(workshops)");
  if (!rows.some((c) => c.name === "time_text")) await query("ALTER TABLE workshops ADD COLUMN time_text TEXT NOT NULL DEFAULT ''");
  const projectColumns = (await query("PRAGMA table_info(projects)")).rows;
  if (!projectColumns.some((c) => c.name === "url")) await query("ALTER TABLE projects ADD COLUMN url TEXT NOT NULL DEFAULT ''");
  console.log(`✓ Tables ready in ${usingTurso ? "Turso" : "local.db"}`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("• ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipped creating the admin login");
    return;
  }
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  await repo.upsertAdmin(email, process.env.ADMIN_NAME ?? "Admin", await bcrypt.hash(password, 10));
  console.log(`✓ Admin login ready: ${email}`);
}

async function isEmpty(table: string) {
  const { rows } = await query(`SELECT COUNT(*) AS n FROM ${table}`);
  return rows[0].n === 0;
}

const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };

// "Aug 16, 2026" + "9:00 AM" -> "2026-08-16T09:00"
function toLocalIso(date: string, time: string) {
  const d = date.match(/^(\w{3}) (\d{1,2}), (\d{4})$/);
  const t = time.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!d || !t) throw new Error(`Cannot parse workshop date/time: "${date}" "${time}"`);
  const h = (Number(t[1]) % 12) + (t[3] === "PM" ? 12 : 0);
  return `${d[3]}-${MONTHS[d[1]]}-${d[2].padStart(2, "0")}T${String(h).padStart(2, "0")}:${t[2]}`;
}

async function seedContent() {
  if (await isEmpty("workshops")) {
    for (const w of workshops) {
      const [start = "", end = ""] = w.time.split("-").map((s) => s.trim());
      const at = (time: string) => (w.date ? toLocalIso(w.date, time) : "");
      await repo.create(repo.resources.workshops, {
        title: w.title.trim(),
        description: w.description,
        starts_at: at(start),
        ends_at: at(end),
        time_text: w.date ? "" : w.time,
        location: w.location,
        instructor: w.instructor.replace(/^Instructor - /, ""),
        capacity: parseInt(w.capacity, 10) || 0,
        tag: w.tag,
        // The placeholder link in content.ts is not a real URL; leave it blank for the admin to fill in.
        registration_link: w.registrationLink.startsWith("http") ? w.registrationLink : "",
        poster_url: w.posterUrl,
        status: "Auto",
        published: true,
      });
    }
    console.log(`✓ Seeded ${workshops.length} workshops`);
  }
  if (await isEmpty("testimonials")) {
    for (const [i, t] of testimonials.entries()) {
      await repo.create(repo.resources.testimonials, { text: t.text, image_url: t.image, name: t.name, role: t.role, sort_order: i, published: true });
    }
    console.log(`✓ Seeded ${testimonials.length} testimonials`);
  }
  if (await isEmpty("projects")) {
    for (const [i, p] of projects.entries()) {
      await repo.create(repo.resources.projects, {
        slug: p.id, client: p.client, title: p.title, description: p.description, category: p.category, url: p.url, images: p.images,
        metrics: p.metrics, stack: p.stack, sort_order: i, published: true,
      });
    }
    console.log(`✓ Seeded ${projects.length} projects`);
  }
  if (await isEmpty("team_members")) {
    for (const [i, m] of teamMembersContent.entries()) {
      await repo.create(repo.resources.team, {
        name: m.name, role: m.role, qualification: m.qualification,
        linkedin: m.social.linkedin === "#" ? "" : m.social.linkedin, sort_order: i, published: true,
      });
    }
    console.log(`✓ Seeded ${teamMembersContent.length} team members`);
  }
  if (await isEmpty("faqs")) {
    for (const [i, f] of coursesFAQs.entries()) {
      await repo.create(repo.resources.faqs, { question: f.title, answer: f.content, sort_order: i, published: true });
    }
    console.log(`✓ Seeded ${coursesFAQs.length} FAQs`);
  }
}

try {
  await createTables();
  await seedAdmin();
  await seedContent();
} catch (e) {
  console.error("✗ Setup failed. If you are using Turso, check TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in .env.");
  console.error(e);
  process.exitCode = 1;
} finally {
  client.close();
}
