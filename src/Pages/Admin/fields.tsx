/* eslint-disable @typescript-eslint/no-explicit-any -- field values are shaped at runtime by the field specs */
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, X } from "lucide-react";
import { Icon } from "../../lib/icons";
import { errMsg, uploadFiles } from "./adminApi";
import type { Field } from "./resources";

export const inputCls =
  "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20";

// A small, curated set so the admin can pick by name; any lucide icon name also works if typed in.
const ICONS = [
  "Code2", "Zap", "Cpu", "Monitor", "Smartphone", "BrainCircuit", "Bot", "Compass", "Layers3", "Hammer",
  "ShieldCheck", "Rocket", "Database", "Globe", "Palette", "BookOpen", "GraduationCap", "Users", "Lightbulb",
  "Wrench", "Cloud", "Lock", "Terminal", "Server", "Network", "Sparkles", "Target", "Trophy", "Camera", "Mail",
];

// Opens the device's file chooser, uploads what was picked and hands back the new links.
function useDeviceUpload({ accept, multiple = false, onDone }: { accept: string; multiple?: boolean; onDone: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const done = await uploadFiles(Array.from(files));
      onDone(done.map((f) => f.url));
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return {
    busy,
    error,
    open: () => input.current?.click(),
    input: <input ref={input} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => upload(e.target.files)} />,
  };
}

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const MAX_UPLOAD = "Maximum 50 MB for each file";

// The size of the picture or video behind a link; 0 while unknown (or if another site hides it).
function useFileSize(url: string) {
  const [found, setFound] = useState({ url: "", bytes: 0 });
  useEffect(() => {
    if (!url) return;
    let alive = true;
    fetch(url, { method: "HEAD" })
      .then((r) => {
        const media = /^(image|video)\//.test(r.headers.get("content-type") ?? "");
        if (alive && r.ok && media) setFound({ url, bytes: Number(r.headers.get("content-length")) });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [url]);
  return found.url === url ? found.bytes : 0;
}

function SizeTag({ url }: { url: string }) {
  const bytes = useFileSize(url);
  return bytes ? <span className="absolute left-1 top-1 rounded bg-black/70 px-1 text-[10px] text-white">{mb(bytes)}</span> : null;
}

function Thumb({ url, video }: { url: string; video?: boolean }) {
  return video ? (
    <video src={url} className="h-full w-full object-cover" muted />
  ) : (
    <img src={url} alt="" className="h-full w-full object-cover" />
  );
}

export function ImageField({ value, onChange, video = false, builtin }: { value: string; onChange: (v: string) => void; video?: boolean; builtin?: string }) {
  const device = useDeviceUpload({ accept: video ? "image/*,video/mp4,video/webm" : "image/*", onDone: ([url]) => onChange(url) });
  const bytes = useFileSize(value || builtin || "");
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
        {value || builtin ? <Thumb url={value || builtin!} video={video} /> : <ImagePlus size={22} />}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={device.open} disabled={device.busy} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 transition hover:border-[var(--accent)] hover:bg-slate-100">
            {device.busy ? "Uploading…" : value ? "Change" : video ? "Upload video" : "Upload image"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="rounded-full px-3 py-1.5 text-xs text-slate-500 hover:text-red-600">
              Remove
            </button>
          )}
        </div>
        <input className={`${inputCls} !py-1.5 text-xs`} placeholder="…or paste a link" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        <p className="text-xs text-slate-500">{bytes ? `This file: ${mb(bytes)}. ` : ""}{MAX_UPLOAD}.</p>
        {device.error && <p className="text-xs text-red-600">{device.error}</p>}
      </div>
      {device.input}
    </div>
  );
}

export function ImagesField({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const device = useDeviceUpload({ accept: "image/*", multiple: true, onDone: (urls) => onChange([...list, ...urls]) });
  const move = (i: number, d: number) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {list.map((url, i) => (
          <div key={url + i} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <Thumb url={url} />
            <SizeTag url={url} />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="flex">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="p-1 text-white/80 hover:text-white disabled:opacity-30" aria-label="Move earlier"><ArrowLeft size={13} /></button>
                <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="p-1 text-white/80 hover:text-white disabled:opacity-30" aria-label="Move later"><ArrowRight size={13} /></button>
              </span>
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="p-1 text-white/80 hover:text-red-300" aria-label="Remove"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={device.open}
          disabled={device.busy}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 hover:border-[var(--accent)] hover:text-slate-900"
        >
          <ImagePlus size={20} /> {device.busy ? "Uploading…" : "Add"}
        </button>
      </div>
      {device.input}
      <p className="mt-2 text-xs text-slate-500">{MAX_UPLOAD}.</p>
      {device.error && <p className="mt-2 text-xs text-red-600">{device.error}</p>}
    </div>
  );
}

export function FieldInput({ field, value, onChange }: { field: Field; value: any; onChange: (v: any) => void }) {
  switch (field.type) {
    case "textarea":
      return <textarea className={inputCls} rows={4} value={value ?? ""} required={field.required} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <input type="number" className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "datetime":
      return <input type="datetime-local" className={inputCls} value={value ?? ""} required={field.required} onChange={(e) => onChange(e.target.value)} />;
    case "bool":
      return (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          Yes
        </label>
      );
    case "select":
      return (
        <select className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options!.map((o) => (
            <option key={o} value={o} className="bg-white">{o}</option>
          ))}
        </select>
      );
    case "image":
      return <ImageField value={value ?? ""} onChange={onChange} builtin={field.builtin} />;
    case "video":
      return <ImageField value={value ?? ""} onChange={onChange} video />;
    case "images":
      return <ImagesField value={value ?? []} onChange={onChange} />;
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input type="color" className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-transparent" value={/^#[0-9a-f]{6}$/i.test(value ?? "") ? value : "#00AEEF"} onChange={(e) => onChange(e.target.value)} />
          <input className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
    case "icon":
      return (
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[var(--accent)]">
            <Icon name={value ?? ""} size={18} />
          </span>
          <input className={inputCls} list="admin-icon-names" value={value ?? ""} placeholder="e.g. Code2" onChange={(e) => onChange(e.target.value)} />
          <datalist id="admin-icon-names">
            {ICONS.map((n) => <option key={n} value={n} />)}
          </datalist>
        </div>
      );
    case "pairs": {
      const pairs: { label: string; value: string }[] = value ?? [];
      const set = (i: number, patch: Partial<{ label: string; value: string }>) =>
        onChange(pairs.map((p, j) => (j === i ? { ...p, ...patch } : p)));
      return (
        <div className="space-y-2">
          {pairs.map((p, i) => (
            <div key={i} className="flex gap-2">
              <input className={inputCls} placeholder="Label" value={p.label} onChange={(e) => set(i, { label: e.target.value })} />
              <input className={inputCls} placeholder="Value" value={p.value} onChange={(e) => set(i, { value: e.target.value })} />
              <button type="button" aria-label="Remove" className="px-2 text-slate-500 hover:text-red-600" onClick={() => onChange(pairs.filter((_, j) => j !== i))}>
                <X size={16} />
              </button>
            </div>
          ))}
          <button type="button" className="text-xs text-[var(--accent)] hover:underline" onClick={() => onChange([...pairs, { label: "", value: "" }])}>
            + Add row
          </button>
        </div>
      );
    }
    case "tags":
      // Stored as a list; edited as comma-separated text. `value` is the raw text while editing.
      return <input className={inputCls} value={Array.isArray(value) ? value.join(", ") : (value ?? "")} placeholder={field.placeholder ?? "Comma separated"} onChange={(e) => onChange(e.target.value)} />;
    default:
      return <input className={inputCls} value={value ?? ""} required={field.required} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function FieldRow({ field, children }: { field: Field; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {field.label}{field.required && " *"}
      </label>
      {children}
      {field.size && <p className="mt-1 text-xs font-medium text-slate-600">Best size: {field.size} pixels</p>}
      {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
    </div>
  );
}
