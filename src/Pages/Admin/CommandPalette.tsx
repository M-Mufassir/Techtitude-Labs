import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { AdminIcon } from "./AdminIcons";
import { modes, sections, type Mode } from "./sections";

/** Ctrl/⌘ + K jump-to-section search across Academy, Studio and Site. */
export default function CommandPalette({ open, onClose, onGo }: { open: boolean; onClose: () => void; onGo: (mode: Mode, id: string) => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections.filter((s) => !q || `${s.label} ${s.description} ${s.page?.label ?? ""} ${s.mode}`.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  if (!open) return null;

  const choose = (i: number) => {
    const s = results[i];
    if (s) {
      onGo(s.mode, s.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/70 p-4 pt-[12vh] " onMouseDown={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search size={18} className="text-slate-500" />
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") choose(active);
              else if (e.key === "Escape") onClose();
            }}
            placeholder="Jump to a section… (workshops, hero, gallery)"
            className="h-14 flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
          />
          <kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] text-slate-500">ESC</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-slate-500">No sections match “{query}”.</li>}
          {results.map((s, i) => {
            const m = modes.find((x) => x.id === s.mode)!;
            return (
              <li key={s.id}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left ${i === active ? "bg-slate-100" : ""}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                    <AdminIcon name={s.icon} size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900">{s.label}</span>
                    <span className="block truncate text-xs text-slate-500">{s.page ? `On ${s.page.label}` : "Admin only"}</span>
                  </span>
                  <span className="text-xs text-slate-500">
                    {m.label}
                  </span>
                  {i === active && <CornerDownLeft size={14} className="text-slate-500" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
