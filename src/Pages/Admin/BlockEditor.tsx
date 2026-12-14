/* eslint-disable @typescript-eslint/no-explicit-any -- block items are shaped at runtime by blocks.ts */
import { Fragment, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { adminFetch, errMsg } from "./adminApi";
import type { BlockSpec } from "./blocks";
import { FieldInput, FieldRow } from "./fields";
import type { Field } from "./resources";
import { btnPrimary, card } from "./styles";

type Item = Record<string, any>;
interface Entry {
  uid: number;
  value: Item;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v ?? null));

// Turn editor state back into clean data: comma text -> lists, numeric strings -> numbers, blank rows dropped.
function normalise(fields: Field[], item: Item): Item {
  const out = { ...item };
  for (const f of fields) {
    const v = out[f.key];
    if (f.type === "tags") out[f.key] = Array.isArray(v) ? v : String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "number") out[f.key] = v === "" || v === undefined ? 0 : Number(v);
    else if (f.type === "pairs") out[f.key] = (v ?? []).filter((p: any) => p.label?.trim() || p.value?.trim());
  }
  return out;
}

export default function BlockEditor({ spec }: { spec: BlockSpec }) {
  const uid = useRef(0);
  const wrap = (v: Item): Entry => ({ uid: ++uid.current, value: v });

  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [custom, setCustom] = useState(false); // is something saved in the database?
  const [saved, setSaved] = useState("");
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  const toState = (data: unknown): Entry[] => (spec.kind === "list" ? (clone(data) as Item[]) : [clone(data) as Item]).map(wrap);

  useEffect(() => {
    let alive = true;
    adminFetch<{ data: unknown }>(`/blocks/${spec.key}`)
      .then(({ data }) => {
        if (!alive) return;
        const start = toState(data ?? spec.defaults);
        setEntries(start);
        setCustom(data !== null);
        setSaved(JSON.stringify(start.map((e) => normalise(spec.fields, e.value))));
        setOpen(new Set(start.length <= 2 ? start.map((e) => e.uid) : []));
      })
      .catch((e) => alive && setError(errMsg(e)));
    return () => {
      alive = false;
    };
    // toState only closes over `spec` and a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.key, version]);

  if (!entries) return error ? <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p> : <p className="py-12 text-center text-slate-500">Loading…</p>;

  const current = entries.map((e) => normalise(spec.fields, e.value));
  const dirty = JSON.stringify(current) !== saved;

  const setItem = (uidv: number, key: string, v: any) => {
    setMessage("");
    setEntries((es) => es!.map((e) => (e.uid === uidv ? { ...e, value: { ...e.value, [key]: v } } : e)));
  };
  const move = (i: number, d: number) => {
    setMessage("");
    setEntries((es) => {
      const next = [...es!];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  };
  const toggle = (u: number) => setOpen((o) => {
    const n = new Set(o);
    if (n.has(u)) n.delete(u);
    else n.add(u);
    return n;
  });

  async function save() {
    setBusy(true);
    setError("");
    try {
      const data = spec.kind === "list" ? current : current[0];
      await adminFetch(`/blocks/${spec.key}`, { method: "PUT", body: { data } });
      setSaved(JSON.stringify(current));
      setCustom(true);
      setMessage("Saved. It's live on the site now.");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (!window.confirm("Discard your saved version and go back to the built-in content? This can't be undone.")) return;
    setBusy(true);
    setError("");
    try {
      await adminFetch(`/blocks/${spec.key}`, { method: "DELETE" });
      setMessage("Reset to the built-in content.");
      setVersion((v) => v + 1);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  const fieldsFor = (e: Entry) => (
    <div className="space-y-4">
      {spec.fields.map((f, i) => (
        <Fragment key={f.key}>
          {f.group && f.group !== spec.fields[i - 1]?.group && <h3 className="border-t border-slate-200 pt-4 text-sm font-semibold first:border-0 first:pt-0">{f.group}</h3>}
          <FieldRow field={f}>
            <FieldInput field={f} value={e.value[f.key]} onChange={(v) => setItem(e.uid, f.key, v)} />
          </FieldRow>
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className="pb-24">
      {spec.kind === "object" ? (
        <div className={`${card} p-5 md:p-6`}>{fieldsFor(entries[0])}</div>
      ) : (
        <div className="space-y-3">
          {entries.length === 0 && <p className="rounded-md border border-dashed border-slate-200 py-10 text-center text-slate-500">Nothing here yet. Add the first {spec.itemLabel}.</p>}
          {entries.map((e, i) => {
            const isOpen = open.has(e.uid);
            const heading = String(e.value[spec.titleKey ?? ""] || "").trim();
            return (
              <div key={e.uid} className={`${card} transition-colors ${isOpen ? "border-[var(--accent)]/30" : ""}`}>
                <div className="flex items-center gap-2 px-3 py-2.5">
                  <button type="button" onClick={() => toggle(e.uid)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    {isOpen ? <ChevronDown size={16} className="shrink-0 text-slate-500" /> : <ChevronRight size={16} className="shrink-0 text-slate-500" />}
                    <span className="shrink-0 rounded-md bg-[var(--accent)]/15 px-1.5 py-0.5 text-[10px] text-[var(--accent)]">{i + 1}</span>
                    <span className={`truncate text-sm font-medium ${heading ? "" : "text-slate-500"}`}>{heading || `New ${spec.itemLabel}`}</span>
                  </button>
                  <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-25"><ChevronUp size={19} /></button>
                  <button type="button" title="Move down" disabled={i === entries.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-25"><ChevronDown size={19} /></button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => window.confirm(`Delete this ${spec.itemLabel}?`) && setEntries((es) => es!.filter((x) => x.uid !== e.uid))}
                    className="rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-red-600"
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
                {isOpen && <div className="border-t border-slate-200 p-4">{fieldsFor(e)}</div>}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const entry = wrap(clone(spec.blank ?? {}));
              setEntries((es) => [...es!, entry]);
              setOpen((o) => new Set(o).add(entry.uid));
              setMessage("");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-3.5 text-sm text-slate-600 transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 hover:text-slate-900"
          >
            <Plus size={16} /> Add {spec.itemLabel}
          </button>
        </div>
      )}

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-4 py-3 md:left-60">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 text-sm">
            {error ? (
              <span className="text-red-700">{error}</span>
            ) : dirty ? (
              <span className="text-amber-700">● Unsaved changes</span>
            ) : message ? (
              <span className="text-green-700">✓ {message}</span>
            ) : (
              <span className="text-slate-500">{custom ? "Showing your saved version." : "Showing the built-in content. Save to customise it."}</span>
            )}
          </div>
          {custom && (
            <button type="button" disabled={busy} onClick={reset} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-slate-500 hover:text-slate-900 disabled:opacity-50">
              <RotateCcw size={14} /> Reset to built-in
            </button>
          )}
          <button type="button" disabled={busy || !dirty} onClick={save} className={btnPrimary}>
            <Save size={16} /> {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
