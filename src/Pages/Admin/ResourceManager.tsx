/* eslint-disable @typescript-eslint/no-explicit-any -- rows and form values are shaped at runtime by resources.ts */
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { adminFetch, errMsg } from "./adminApi";
import { FieldInput, FieldRow } from "./fields";
import type { Column, ResourceConfig } from "./resources";
import { btnGhost, btnPrimary, card } from "./styles";

type Row = Record<string, any>;
type Form = Record<string, any>;

// "2026-12-20 09:00:00" (DB) <-> "2026-12-20T09:00" (<input type="datetime-local">)
const toInput = (v: unknown) => (typeof v === "string" && v ? v.replace(" ", "T").slice(0, 16) : "");

function toForm(config: ResourceConfig, row: Row | null): Form {
  const form: Form = { ...config.defaults };
  if (!row) return form;
  for (const f of config.fields) {
    const v = row[f.key];
    if (f.type === "datetime") form[f.key] = toInput(v);
    else if (f.type === "tags") form[f.key] = Array.isArray(v) ? v.join(", ") : "";
    else if (f.type === "bool") form[f.key] = !!v;
    else form[f.key] = v ?? (f.type === "pairs" ? [] : "");
  }
  return form;
}

function toPayload(config: ResourceConfig, form: Form) {
  const out: Form = {};
  for (const f of config.fields) {
    const v = form[f.key];
    if (f.type === "tags") out[f.key] = String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "pairs") out[f.key] = (v ?? []).filter((p: any) => p.label?.trim() || p.value?.trim());
    else if (f.type === "images") out[f.key] = Array.isArray(v) ? v : [];
    else if (f.type === "number") out[f.key] = v === "" || v === undefined ? 0 : Number(v);
    else out[f.key] = v;
  }
  return out;
}

function cell(row: Row, col: Column) {
  const key = col.key;
  const v = row[key];
  if (col.image) {
    return v ? <img src={v} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-[10px] text-slate-400">none</span>;
  }
  if (key === "starts_at" && typeof v === "string") return v.slice(0, 16).replace("T", " ");
  const s = String(v ?? "");
  return s.length > 80 ? `${s.slice(0, 80)}…` : s;
}

/** `scope` limits the list to matching rows and is stamped on new ones (e.g. reviews of one side). */
export default function ResourceManager({ config, scope }: { config: ResourceConfig; scope?: Row }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ row: Row | null } | null>(null);
  const [form, setForm] = useState<Form>({});
  const [saving, setSaving] = useState(false);

  const [version, setVersion] = useState(0);
  const load = () => setVersion((v) => v + 1);

  // The parent remounts this component per tab (key=config.key), so state starts fresh each time.
  useEffect(() => {
    let alive = true;
    adminFetch<Row[]>(`/${config.key}`)
      .then((r) => alive && setRows(scope ? r.filter((row) => Object.entries(scope).every(([k, v]) => row[k] === v)) : r))
      .catch((e) => alive && setError(errMsg(e)));
    return () => {
      alive = false;
    };
    // `scope` is fixed for the life of this instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.key, version]);

  const open = (row: Row | null) => {
    setForm(toForm(config, row));
    setError("");
    setEditing({ row });
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = toPayload(config, form);
      if (editing?.row) await adminFetch(`/${config.key}/${editing.row.id}`, { method: "PUT", body: payload });
      else await adminFetch(`/${config.key}`, { method: "POST", body: { ...payload, ...scope } });
      setEditing(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisible(row: Row) {
    try {
      await adminFetch(`/${config.key}/${row.id}`, { method: "PUT", body: { published: !row.published } });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete this ${config.singular}? This cannot be undone.`)) return;
    try {
      await adminFetch(`/${config.key}/${row.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-slate-500">{rows ? `${rows.length} ${rows.length === 1 ? config.singular : config.singular + "s"}` : ""}</span>
        <button onClick={() => open(null)} className={btnPrimary}>
          <Plus size={16} /> New {config.singular}
        </button>
      </div>

      {error && !editing && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-500">
            <tr>
              {config.columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-normal">{c.label}</th>
              ))}
              <th className="px-4 py-3 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows === null && !error && (
              <tr><td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-slate-500">Loading…</td></tr>
            )}
            {rows?.length === 0 && (
              <tr><td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-slate-500">Nothing here yet.</td></tr>
            )}
            {rows?.map((row) => (
              <tr key={row.id} className={`border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50 ${row.published ? "" : "opacity-50"}`}>
                {config.columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 align-top text-slate-700">{cell(row, c)}</td>
                ))}
                <td className="px-4 py-3 align-top">
                  <div className="flex justify-end gap-1">
                    <button title={row.published ? "Visible: click to hide" : "Hidden: click to show"} onClick={() => toggleVisible(row)} className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900">
                      {row.published ? <Eye size={19} /> : <EyeOff size={19} />}
                    </button>
                    <button title="Edit" onClick={() => open(row)} className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-[var(--accent)]">
                      <Pencil size={19} />
                    </button>
                    <button title="Delete" onClick={() => remove(row)} className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-red-600">
                      <Trash2 size={19} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 pt-12 ">
          <form onSubmit={save} className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold capitalize">
                {editing.row ? "Edit" : "New"} {config.singular}
              </h3>
              <button type="button" aria-label="Close" onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-900">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {config.fields.map((f) => (
                <FieldRow key={f.key} field={f}>
                  <FieldInput field={f} value={form[f.key]} onChange={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))} />
                </FieldRow>
              ))}
            </div>

            {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className={btnGhost}>
                Cancel
              </button>
              <button disabled={saving} className={btnPrimary}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
