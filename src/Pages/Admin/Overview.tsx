import { useEffect, useState } from "react";
import { ChevronRight, ExternalLink } from "lucide-react";
import { AdminIcon } from "./AdminIcons";
import { adminFetch } from "./adminApi";
import { btnGhost, card } from "./styles";
import { modes, type Mode, type Section } from "./sections";

export interface InboxRow {
  id: number;
  form_type: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  created_at: string;
}

type Row = Record<string, unknown>;

interface Counts {
  workshops?: Row[];
  projects?: Row[];
  invoices?: Row[];
  testimonials?: Row[];
  team?: Row[];
  faqs?: Row[];
  media?: Row[];
}

/** Landing page for one mode: key numbers, recent inquiries and a list of every editable section. */
export default function Overview({
  mode,
  sections,
  badges,
  inbox,
  onOpen,
}: {
  mode: Mode;
  sections: Section[];
  badges: Record<string, number>;
  inbox: InboxRow[];
  onOpen: (id: string) => void;
}) {
  const info = modes.find((m) => m.id === mode)!;
  const [counts, setCounts] = useState<Counts>({});

  useEffect(() => {
    let alive = true;
    const get = (path: string) => adminFetch<Row[]>(path).catch(() => undefined);
    Promise.all([get("/workshops"), get("/projects"), get("/invoices"), get("/testimonials"), get("/team"), get("/faqs"), get("/media")]).then(
      ([workshops, projects, invoices, testimonials, team, faqs, media]) =>
        alive && setCounts({ workshops, projects, invoices, testimonials, team, faqs, media }),
    );
    return () => {
      alive = false;
    };
  }, []);

  const n = (rows?: Row[]) => (rows ? rows.length : "–");
  const projectReviews = counts.projects ? counts.projects.filter((p) => p.published && p.show_in_reviews !== 0 && String(p.review_text ?? "").trim()).length : 0;
  const reviews = (side: string) =>
    counts.testimonials
      ? counts.testimonials.filter((t) => t.side === side).length + (side === "studio" ? projectReviews : 0)
      : "–";
  const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Colombo" });
  const upcoming = counts.workshops ? counts.workshops.filter((w) => w.published && String(w.starts_at) >= now).length : "–";
  const mine = inbox.filter((r) => r.form_type === mode);
  const newCount = mine.filter((r) => r.status === "New").length;
  const inboxSection = sections.find((s) => s.kind === "inbox");

  const stats =
    mode === "academy"
      ? [
          { label: "Upcoming workshops", value: upcoming },
          { label: "Reviews", value: reviews("academy") },
          { label: "FAQs", value: n(counts.faqs) },
          { label: "New enrollments", value: newCount },
        ]
      : mode === "studio"
        ? [
            { label: "Projects", value: n(counts.projects) },
            { label: "Invoices", value: n(counts.invoices) },
            { label: "Partner reviews", value: reviews("studio") },
            { label: "New inquiries", value: newCount },
          ]
        : [
            { label: "Team members", value: n(counts.team) },
            { label: "Media files", value: n(counts.media) },
            { label: "Portfolio projects", value: n(counts.projects) },
            { label: "Reviews", value: n(counts.testimonials) },
          ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{info.label}</h1>
          <p className="mt-1 text-sm text-slate-500">{info.tagline}. Changes show on the website when you save.</p>
        </div>
        <a href={mode === "studio" ? "/studio" : mode === "academy" ? "/academy" : "/"} target="_blank" rel="noreferrer" className={btnGhost}>
          View website <ExternalLink size={14} />
        </a>
      </header>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white px-5 py-4">
            <dt className="text-sm text-slate-500">{s.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      {inboxSection && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Recent {mode === "academy" ? "enrollments" : "inquiries"}</h2>
            <button onClick={() => onOpen(inboxSection.id)} className="text-sm text-[var(--accent)] hover:underline">
              View all
            </button>
          </div>
          <div className={`${card} overflow-hidden`}>
            {mine.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">Nothing yet. Messages sent from the Contact page show up here.</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {mine.slice(0, 5).map((r) => (
                  <li key={r.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{r.name || r.email}</div>
                      <div className="truncate text-slate-500">{r.subject}</div>
                    </div>
                    <span className="hidden text-slate-500 sm:block">{r.created_at.slice(0, 10)}</span>
                    <span className={`w-20 text-right ${r.status === "New" ? "font-semibold text-[var(--accent)]" : "text-slate-500"}`}>{r.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-semibold">Edit the website</h2>
        <ul className={`${card} divide-y divide-slate-200 overflow-hidden`}>
          {sections.map((s) => (
            <li key={s.id}>
              <button onClick={() => onOpen(s.id)} className="flex w-full items-center gap-4 px-5 py-3 text-left text-sm transition-colors hover:bg-slate-50">
                <span className="shrink-0 text-[var(--accent)]"><AdminIcon name={s.icon} size={21} /></span>
                <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                  <span className="block font-medium sm:w-56 sm:shrink-0">{s.label}</span>
                  <span className="block min-w-0">
                    <span className="block truncate text-slate-500">{s.description}</span>
                    <span className="block truncate text-xs text-slate-400">
                      {s.where?.length ? `Shows on: ${s.where[0].trail}${s.where.length > 1 ? ` + ${s.where.length - 1} more` : ""}` : "Dashboard only"}
                    </span>
                  </span>
                </span>
                {badges[s.id] > 0 && <span className="shrink-0 font-semibold text-[var(--accent)]">{badges[s.id]} new</span>}
                <ChevronRight size={19} className="shrink-0 text-slate-600" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
