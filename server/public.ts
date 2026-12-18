// Maps database rows to the exact shapes the React pages already consume from content.ts,
// so switching a page from static data to the API is a one-line change.
import type { Row } from "./db.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-08-16 09:00:00" -> parts. DATETIMEs are naive local (Sri Lanka) times.
function parts(dt: string) {
  const [, y, mo, d, h, mi] = dt.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/)!;
  return { y: +y, mo: +mo, d: +d, h: +h, mi: +mi };
}

function fmtDate(dt: string) {
  const p = parts(dt);
  return `${MONTHS[p.mo - 1]} ${String(p.d).padStart(2, "0")}, ${p.y}`;
}

function fmtTime(dt: string) {
  const p = parts(dt);
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  return `${h12}:${String(p.mi).padStart(2, "0")} ${p.h < 12 ? "AM" : "PM"}`;
}

// Current wall-clock time in Sri Lanka, as a string comparable with DATETIME strings.
function nowColombo() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Colombo" });
}

export function publicWorkshops(rows: Row[]) {
  const now = nowColombo();
  const mapped = rows.map((r) => {
    const start = r.starts_at as string;
    const end = (r.ends_at as string | null) ?? null;
    const past = Boolean(start) && (end ?? start) < now;
    const manual = r.status && r.status !== "Auto" ? (r.status as string) : "Registration Open";
    return {
      past,
      startsAt: start.replace(" ", "T"),
      item: {
        id: `ws-${r.id}`,
        title: r.title as string,
        description: r.description as string,
        date: start ? fmtDate(start) : "",
        time: !start ? ((r.time_text as string) || "") : end ? `${fmtTime(start)} - ${fmtTime(end)}` : fmtTime(start),
        location: r.location as string,
        instructor: r.instructor ? `Instructor - ${r.instructor}` : "",
        capacity: r.capacity ? `${r.capacity} Seats` : "",
        status: past ? "Completed" : manual,
        tag: r.tag as string,
        registrationLink: r.registration_link as string,
        posterUrl: (r.poster_url as string) || "",
        startsAt: start.replace(" ", "T"),
      },
    };
  });
  // Upcoming first (soonest first), then finished ones (most recent first).
  const upcoming = mapped.filter((m) => !m.past).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const done = mapped.filter((m) => m.past).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return [...upcoming, ...done].map((m) => m.item);
}

export const publicTestimonials = (rows: Row[]) =>
  rows.map((r) => ({ text: r.text, image: r.image_url, name: r.name, role: r.role, rating: 5, side: r.side || "academy" }));

export const publicProjectReviews = (rows: Row[]) =>
  rows
    .filter((r) => r.show_in_reviews !== 0 && String(r.review_text ?? "").trim() !== "")
    .map((r) => ({
      text: String(r.review_text ?? "").trim(),
      image: String(r.customer_image ?? "").trim(),
      name: String(r.customer_name || r.client || r.title || "").trim(),
      role: String(r.customer_role || r.client || "").trim(),
      rating: Math.min(5, Math.max(1, Number(r.review_rating) || 5)),
      side: "studio",
      projectId: String(r.slug ?? ""),
    }));

export const publicClients = (projectRows: Row[], manualClients: unknown) => {
  const seen = new Set<string>();
  const out: { name: string; logo: string; url: string; projectId?: string }[] = [];

  const pushUnique = (item: { name: string; logo: string; url: string; projectId?: string }) => {
    if (!item.name && !item.logo) return;
    const key = (item.name || item.logo).toLowerCase().trim();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  for (const r of projectRows) {
    if (!r.show_in_clients) continue;
    const name = String(r.client || r.title || "").trim();
    const logo = String(r.company_logo ?? "").trim();
    if (!name && !logo) continue;
    pushUnique({
      name,
      logo,
      url: String(r.url ?? "").trim(),
      projectId: String(r.slug ?? ""),
    });
  }

  if (Array.isArray(manualClients)) {
    for (const raw of manualClients) {
      if (!raw || typeof raw !== "object") continue;
      const c = raw as Record<string, unknown>;
      pushUnique({
        name: String(c.name ?? "").trim(),
        logo: String(c.logo ?? "").trim(),
        url: String(c.url ?? "").trim(),
      });
    }
  }

  return out;
};

export const publicProjects = (rows: Row[]) =>
  rows
    .filter((r) => r.show_in_portfolio !== 0)
    .map((r) => ({
      id: r.slug,
      client: r.client,
      title: r.title,
      description: r.description,
      metrics: r.metrics,
      stack: r.stack,
      category: r.category,
      url: (r.url as string) || "",
      images: Array.isArray(r.images) ? r.images : [],
      companyLogo: (r.company_logo as string) || "",
      customerName: (r.customer_name as string) || "",
      customerRole: (r.customer_role as string) || "",
      customerImage: (r.customer_image as string) || "",
      reviewText: (r.review_text as string) || "",
      reviewRating: Math.min(5, Math.max(1, Number(r.review_rating) || 5)),
    }));

export const publicTeam = (rows: Row[]) =>
  rows.map((r) => ({
    id: String(r.id),
    name: r.name,
    role: r.role,
    qualification: r.qualification,
    photoUrl: r.photo_url || "",
    social: { linkedin: r.linkedin || "#" },
  }));

export const publicFaqs = (rows: Row[]) => rows.map((r) => ({ title: r.question, content: r.answer }));
