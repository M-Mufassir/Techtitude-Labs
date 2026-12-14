import { useEffect, useRef, useState } from "react";
import { Check, Copy, Film, Trash2, Upload } from "lucide-react";
import { adminFetch, errMsg, uploadFiles, type MediaItem } from "./adminApi";
import { btnPrimary, card } from "./styles";

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/**
 * The media library. With `onPick` it is a chooser (click a file to use it);
 * without it, it is the management page (copy link / delete).
 */
export default function MediaLibrary({ onPick, videoOk = false, onChange }: { onPick?: (url: string) => void; videoOk?: boolean; onChange?: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [version, setVersion] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    adminFetch<MediaItem[]>("/media")
      .then((r) => alive && setItems(r))
      .catch((e) => alive && setError(errMsg(e)));
    return () => {
      alive = false;
    };
  }, [version]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const done = await uploadFiles(Array.from(files));
      if (onPick && done.length === 1) onPick(done[0].url);
      else setVersion((v) => v + 1);
      onChange?.();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove(item: MediaItem) {
    if (!window.confirm("Delete this file? Any page still using it will show a broken image.")) return;
    try {
      await adminFetch(`/media/${item.name}`, { method: "DELETE" });
      setVersion((v) => v + 1);
      onChange?.();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(location.origin + url);
      setCopied(url);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* clipboard unavailable (e.g. insecure context): ignore */
    }
  }

  const shown = items?.filter((i) => videoOk || !i.video);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          JPG, PNG, WebP, GIF or AVIF{videoOk ? ", plus MP4/WebM video" : ""} up to 50 MB.
        </p>
        <button
          onClick={() => input.current?.click()}
          disabled={busy}
          className={btnPrimary}
        >
          <Upload size={16} /> {busy ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={input}
          type="file"
          multiple={!onPick}
          accept={videoOk ? "image/*,video/mp4,video/webm" : "image/*"}
          className="hidden"
          onChange={(e) => upload(e.target.files)}
        />
      </div>

      {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {items === null && !error && <p className="py-12 text-center text-slate-500">Loading…</p>}
      {shown?.length === 0 && <p className="rounded-md border border-dashed border-slate-200 py-12 text-center text-slate-500">No files yet. Upload your first image.</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown?.map((item) => (
          <div key={item.name} className={`${card} group overflow-hidden transition-all hover:border-slate-300`}>
            <button
              type="button"
              disabled={!onPick}
              onClick={() => onPick?.(item.url)}
              className={`relative block aspect-square w-full bg-slate-100 ${onPick ? "hover:ring-2 hover:ring-[var(--accent)]" : "cursor-default"}`}
            >
              {item.video ? (
                <span className="flex h-full w-full items-center justify-center text-slate-500"><Film size={32} /></span>
              ) : (
                <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
            </button>
            <div className="flex items-center justify-between gap-1 px-2 py-1.5">
              <span className="text-[11px] text-slate-500">{kb(item.size)}</span>
              {!onPick && (
                <span className="flex">
                  <button title="Copy link" onClick={() => copy(item.url)} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900">
                    {copied === item.url ? <Check size={17} /> : <Copy size={17} />}
                  </button>
                  <button title="Delete" onClick={() => remove(item)} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 hover:text-red-600">
                    <Trash2 size={17} />
                  </button>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
