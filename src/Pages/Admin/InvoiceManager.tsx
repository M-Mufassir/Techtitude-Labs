import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { adminFetch, errMsg } from "./adminApi";
import {
  formatMoney,
  INVOICE_STATUSES,
  type AdminInvoice,
  type AdminProject,
} from "./billingTypes";
import InvoiceModal, { printInvoiceDocument } from "./InvoiceModal";
import { btnPrimary, card } from "./styles";

const statusCls: Record<string, string> = {
  Paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Partial: "border-amber-200 bg-amber-50 text-amber-800",
  Unpaid: "border-slate-300 bg-slate-100 text-slate-700",
  Overdue: "border-red-200 bg-red-50 text-red-700",
  Draft: "border-slate-200 bg-slate-50 text-slate-500",
  Cancelled: "border-slate-200 bg-slate-50 text-slate-400 line-through",
};

const FILTERS = ["All", ...INVOICE_STATUSES] as const;

export default function InvoiceManager() {
  const [invoices, setInvoices] = useState<AdminInvoice[] | null>(null);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [error, setError] = useState("");
  const [modal, setModal] = useState<{ invoice: AdminInvoice | null; mode: "edit" | "preview" } | null>(null);

  const load = useCallback(async () => {
    try {
      const [invRows, projRows] = await Promise.all([
        adminFetch<AdminInvoice[]>("/invoices"),
        adminFetch<AdminProject[]>("/projects").catch(() => [] as AdminProject[]),
      ]);
      setInvoices(invRows);
      setProjects(projRows);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!invoices) return [];
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "All" && inv.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${inv.invoice_number} ${inv.customer_name} ${inv.customer_company} ${inv.project_title} ${inv.status}`.toLowerCase();
      return hay.includes(q);
    });
  }, [invoices, search, statusFilter]);

  const totalsByCurrency = useMemo(() => {
    const map = new Map<string, { total: number; paid: number; due: number }>();
    for (const inv of invoices ?? []) {
      if (inv.status === "Cancelled") continue;
      const cur = inv.currency || "LKR";
      const prev = map.get(cur) ?? { total: 0, paid: 0, due: 0 };
      prev.total += Number(inv.total_amount) || 0;
      prev.paid += Number(inv.amount_paid) || 0;
      prev.due += Number(inv.balance_due) || 0;
      map.set(cur, prev);
    }
    return Array.from(map.entries());
  }, [invoices]);

  async function remove(inv: AdminInvoice) {
    if (!inv.id) return;
    if (!window.confirm(`Delete invoice ${inv.invoice_number}? This cannot be undone.`)) return;
    try {
      await adminFetch(`/invoices/${inv.id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  const primaryCurrency = totalsByCurrency[0]?.[0] ?? "LKR";
  const primaryTotals = totalsByCurrency[0]?.[1] ?? { total: 0, paid: 0, due: 0 };

  return (
    <div className="space-y-6">
      {/* KPI Bar */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 lg:grid-cols-4">
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Invoices</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{invoices ? invoices.length : "–"}</dd>
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Invoiced</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
            {formatMoney(primaryTotals.total, primaryCurrency, 0)}
          </dd>
          {totalsByCurrency.length > 1 && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              + {totalsByCurrency.slice(1).map(([c, v]) => formatMoney(v.total, c, 0)).join(" · ")}
            </p>
          )}
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Paid</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-emerald-700">
            {formatMoney(primaryTotals.paid, primaryCurrency, 0)}
          </dd>
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Balance Due</dt>
          <dd className={`mt-1 text-lg font-semibold tabular-nums ${primaryTotals.due > 0 ? "text-amber-700" : "text-slate-900"}`}>
            {formatMoney(primaryTotals.due, primaryCurrency, 0)}
          </dd>
        </div>
      </dl>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice #, customer, project…"
              className="w-64 rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
            />
          </div>
          <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded px-2.5 py-1 transition ${
                  statusFilter === st ? "bg-[var(--accent)] font-semibold text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={() => setModal({ invoice: null, mode: "edit" })} className={btnPrimary}>
          <Plus size={16} /> New invoice
        </button>
      </div>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Invoices Table */}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice #</th>
              <th className="px-4 py-3 font-medium">Customer &amp; Project</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Paid / Balance</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices === null && !error && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  Loading invoices…
                </td>
              </tr>
            )}
            {invoices !== null && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No invoices yet. Create one here or from any project row.
                </td>
              </tr>
            )}
            {filtered.map((inv) => (
              <tr key={inv.id} className="align-middle transition-colors hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{inv.invoice_number}</div>
                  <div className="text-xs text-slate-400">
                    {inv.issue_date}
                    {inv.due_date ? ` · Due ${inv.due_date}` : ""}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{inv.customer_name || inv.customer_company || "—"}</div>
                  <div className="text-xs text-slate-500">
                    {[inv.customer_company && inv.customer_company !== inv.customer_name ? inv.customer_company : "", inv.project_title]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                  {formatMoney(inv.total_amount, inv.currency)}
                </td>
                <td className="px-4 py-3 text-xs tabular-nums">
                  <div className="text-emerald-700">Paid: {formatMoney(inv.amount_paid, inv.currency)}</div>
                  <div className={inv.balance_due > 0 ? "font-semibold text-amber-800" : "text-slate-400"}>
                    Balance: {formatMoney(inv.balance_due, inv.currency)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusCls[inv.status] ?? statusCls.Unpaid}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      title="Preview invoice"
                      onClick={() => setModal({ invoice: inv, mode: "preview" })}
                      className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-[var(--accent)]"
                    >
                      <Eye size={17} />
                    </button>
                    <button
                      type="button"
                      title="Print / Save PDF"
                      onClick={() => printInvoiceDocument(inv)}
                      className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-[var(--accent)]"
                    >
                      <Printer size={17} />
                    </button>
                    <button
                      type="button"
                      title="Edit invoice"
                      onClick={() => setModal({ invoice: inv, mode: "edit" })}
                      className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-[var(--accent)]"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      title="Delete invoice"
                      onClick={() => void remove(inv)}
                      className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <InvoiceModal
          invoice={modal.invoice}
          initialMode={modal.mode}
          projects={projects}
          onClose={() => setModal(null)}
          onSaved={() => void load()}
        />
      )}
    </div>
  );
}
