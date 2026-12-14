import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { adminFetch, errMsg } from "./adminApi";
import { card } from "./styles";

interface Submission {
  id: number;
  form_type: "academy" | "studio";
  name: string;
  email: string;
  subject: string;
  data: Record<string, unknown>;
  status: string;
  email_sent: number;
  created_at: string;
}

const STATUSES = ["New", "Contacted", "Enrolled", "Closed"];
const FILTERS = ["All", ...STATUSES];

const statusCls: Record<string, string> = {
  New: "border-[var(--accent)] text-[var(--accent)]",
  Contacted: "border-amber-300 text-amber-700",
  Enrolled: "border-green-300 text-green-700",
  Closed: "border-slate-300 text-slate-500",
};

export default function Inbox({ formType }: { formType: "academy" | "studio" }) {
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminFetch<Submission[]>("/submissions")
      .then((r) => alive && setRows(r))
      .catch((e) => alive && setError(errMsg(e)));
    return () => {
      alive = false;
    };
  }, []);

  async function setStatus(id: number, status: string) {
    try {
      await adminFetch(`/submissions/${id}`, { method: "PATCH", body: { status } });
      setRows((rs) => rs?.map((r) => (r.id === id ? { ...r, status } : r)) ?? null);
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this submission permanently?")) return;
    try {
      await adminFetch(`/submissions/${id}`, { method: "DELETE" });
      setRows((rs) => rs?.filter((r) => r.id !== id) ?? null);
    } catch (e) {
      setError(errMsg(e));
    }
  }

  const mine = rows?.filter((r) => r.form_type === formType);
  const visible = mine?.filter((r) => filter === "All" || r.status === filter);
  const newCount = mine?.filter((r) => r.status === "New").length ?? 0;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {mine ? `${mine.length} total` : ""}
          {newCount > 0 && <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-white">{newCount} new</span>}
        </p>
        <div className="flex gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1 text-xs transition ${filter === f ? "bg-[var(--accent)] font-semibold text-white" : "text-slate-500 hover:text-slate-900"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="space-y-2">
        {rows === null && !error && <p className="py-8 text-center text-slate-500">Loading…</p>}
        {visible?.length === 0 && <p className="py-8 text-center text-slate-500">No submissions.</p>}
        {visible?.map((s) => (
          <div key={s.id} className={`${card} transition-colors hover:border-slate-300`}>
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <button aria-label="Toggle details" onClick={() => setOpen(open === s.id ? null : s.id)} className="text-slate-500 hover:text-slate-900">
                {open === s.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </button>
              <span className={`rounded px-2 py-0.5 text-[10px] bg-slate-100 text-slate-600 capitalize`}>
                {s.form_type === "studio" ? "development" : s.form_type}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{s.name || s.email}</div>
                <div className="truncate text-xs text-slate-500">{s.subject}</div>
              </div>
              <span className="hidden text-xs text-slate-500 sm:block">{s.created_at.slice(0, 16)}</span>
              <select
                value={s.status}
                onChange={(e) => setStatus(s.id, e.target.value)}
                className={`rounded-full border bg-transparent px-3 py-1 text-xs ${statusCls[s.status] ?? ""}`}
              >
                {STATUSES.map((o) => (
                  <option key={o} value={o} className="bg-white text-slate-900">{o}</option>
                ))}
              </select>
              <button title="Delete" onClick={() => remove(s.id)} className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-red-600">
                <Trash2 size={19} />
              </button>
            </div>

            {open === s.id && (
              <div className="border-t border-slate-200 px-4 py-4 text-sm">
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[160px_1fr]">
                  <dt className="text-slate-500">Email</dt>
                  <dd><a className="text-[var(--accent)] hover:underline" href={`mailto:${s.email}`}>{s.email}</a></dd>
                  {Object.entries(s.data).map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="capitalize text-slate-500">{k}</dt>
                      <dd className="whitespace-pre-wrap break-words text-slate-700">{String(v ?? "") || "—"}</dd>
                    </div>
                  ))}
                  <dt className="text-slate-500">Notification email</dt>
                  <dd className="text-slate-600">{s.email_sent ? "Sent" : "Not sent (saved here only)"}</dd>
                </dl>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
