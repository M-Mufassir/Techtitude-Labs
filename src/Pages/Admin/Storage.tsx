import { useCallback, useEffect, useState } from "react";
import { adminFetch, errMsg } from "./adminApi";
import MediaLibrary from "./MediaLibrary";
import { card } from "./styles";

type Info = Record<"files" | "bytes" | "used" | "limit" | "submissions" | "testimonials" | "workshops" | "projects" | "invoices" | "team" | "faqs" | "sections", number>;

const size = (n: number) => {
  if (n >= 1024 ** 3) return `${+(n / 1024 ** 3).toFixed(2)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.ceil(n / 1024)} KB`;
};

const records: [keyof Info, string][] = [
  ["submissions", "Form inquiries"],
  ["testimonials", "Reviews"],
  ["workshops", "Workshops"],
  ["projects", "Projects"],
  ["invoices", "Invoices"],
  ["team", "Team members"],
  ["faqs", "FAQs"],
  ["sections", "Edited page sections"],
];

/** What is saved in the database, and the uploaded files themselves. */
export default function Storage() {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminFetch<Info>("/storage")
      .then((r) => {
        setInfo(r);
        setError("");
      })
      .catch((e) => setError(errMsg(e)));
  }, []);
  useEffect(load, [load]);

  const percent = info ? Math.min(100, (info.used / info.limit) * 100) : 0;
  const barColor = percent >= 95 ? "bg-red-600" : percent >= 80 ? "bg-amber-500" : "bg-blue-700";

  return (
    <div className="space-y-8">
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <section className={`${card} p-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold">Database storage</h2>
          <p className="text-sm text-slate-500">
            {info ? `${size(info.used)} of ${size(info.limit)} used` : "–"}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Database storage used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200"
        >
          {/* A small minimum width so that very low usage is still visible. */}
          <div className={`h-full rounded-full ${barColor}`} style={{ width: info ? `max(${percent}%, 0.5rem)` : 0 }} />
        </div>
        {info && (
          <p className="mt-2 text-sm text-slate-500">
            {size(Math.max(0, info.limit - info.used))} free ({percent > 0 && percent < 1 ? "less than 1" : Math.round(percent)}% used)
          </p>
        )}
        {percent >= 80 && (
          <p className="mt-2 text-sm text-red-700">Storage is nearly full. Delete files you no longer need.</p>
        )}
      </section>

      <dl className={`${card} grid grid-cols-2 divide-x divide-slate-200`}>
        <div className="p-4">
          <dt className="text-sm text-slate-500">Photos and videos</dt>
          <dd className="mt-1 text-2xl font-semibold">{info ? info.files : "–"}</dd>
        </div>
        <div className="p-4">
          <dt className="text-sm text-slate-500">Space used by files</dt>
          <dd className="mt-1 text-2xl font-semibold">{info ? size(info.bytes) : "–"}</dd>
        </div>
      </dl>

      <section>
        <h2 className="mb-3 text-base font-semibold">Saved records</h2>
        <ul className={`${card} divide-y divide-slate-100`}>
          {records.map(([key, label]) => (
            <li key={key} className="flex justify-between px-4 py-2.5 text-sm">
              <span>{label}</span>
              <span className="text-slate-500">{info ? info[key] : "–"}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold">Files</h2>
        <MediaLibrary videoOk onChange={load} />
      </section>
    </div>
  );
}
