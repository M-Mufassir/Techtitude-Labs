import { useEffect, useRef, useState, type FormEvent } from "react";
import { Building2, ChevronDown, ChevronRight, Eye, Pencil, Plus, Printer, Save, Trash2, X } from "lucide-react";
import logoImg from "../../assets/Icon/Logo.webp";
import { adminFetch, errMsg } from "./adminApi";
import {
  buildInvoiceDraft,
  computeInvoiceTotals,
  CURRENCIES,
  defaultCompanyProfile,
  formatMoney,
  INVOICE_STATUSES,
  PAYMENT_METHODS,
  type AdminInvoice,
  type AdminProject,
  type CompanyBillingProfile,
  type InvoiceLineItem,
} from "./billingTypes";
import { inputCls } from "./fields";
import { buildInvoiceHtml } from "./invoiceTemplate";
import { btnGhost, btnPrimary } from "./styles";

/** Builds a clean standalone A4 HTML document and prints it through a hidden iframe (no popup blocker, no admin chrome). */
// eslint-disable-next-line react-refresh/only-export-components
export function printInvoiceDocument(invoice: AdminInvoice) {
  const html = buildInvoiceHtml(invoice, new URL(logoImg, window.location.origin).href);

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = iframe.contentDocument;
  if (!win || !doc) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    win.focus();
    win.print();
    setTimeout(() => iframe.remove(), 1500);
  };

  const img = doc.querySelector("img");
  if (img && !img.complete) {
    img.addEventListener("load", triggerPrint, { once: true });
    img.addEventListener("error", triggerPrint, { once: true });
    setTimeout(triggerPrint, 1200);
  } else {
    setTimeout(triggerPrint, 120);
  }
}

const A4_WIDTH = 794; // px at 96dpi
const A4_HEIGHT = 1123;

/** On-screen preview: the exact document that gets printed, scaled down to fit narrow screens. */
function InvoicePreviewSheet({ invoice }: { invoice: AdminInvoice }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(A4_HEIGHT);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / A4_WIDTH)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="mx-auto w-full max-w-[794px]">
      <div className="overflow-hidden bg-white shadow-md" style={{ height: height * scale }}>
        <iframe
          title="Invoice preview"
          srcDoc={buildInvoiceHtml(invoice, new URL(logoImg, window.location.origin).href)}
          onLoad={(e) => setHeight(e.currentTarget.contentDocument?.body.scrollHeight || A4_HEIGHT)}
          className="origin-top-left border-0"
          style={{ width: A4_WIDTH, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}

interface InvoiceModalProps {
  /** Existing invoice to edit/preview, or null to create a brand new invoice. */
  invoice: AdminInvoice | null;
  /** Optional project to pre-fill a new invoice from. */
  initialProject?: AdminProject | null;
  /** Initial view tab inside the popup. */
  initialMode?: "edit" | "preview";
  /** Available projects for linking / auto-fill. */
  projects: AdminProject[];
  onClose: () => void;
  onSaved: (saved: AdminInvoice) => void;
}

export default function InvoiceModal({
  invoice,
  initialProject = null,
  initialMode = "edit",
  projects,
  onClose,
  onSaved,
}: InvoiceModalProps) {
  const [mode, setMode] = useState<"edit" | "preview">(initialMode);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [companyProfile, setCompanyProfile] = useState<CompanyBillingProfile>(() => defaultCompanyProfile());
  const [form, setForm] = useState<AdminInvoice>(() =>
    invoice ? { ...invoice, items: invoice.items?.length ? invoice.items : [] } : buildInvoiceDraft(initialProject, defaultCompanyProfile(), ""),
  );
  const [syncProject, setSyncProject] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingInit, setLoadingInit] = useState(!invoice);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    let alive = true;
    // Load company details from siteSettings (and next invoice number for new invoices).
    Promise.all([
      adminFetch<{ data: Record<string, unknown> | null }>("/blocks/siteSettings").catch(() => ({ data: null })),
      invoice ? Promise.resolve(null) : adminFetch<{ invoice_number: string }>("/invoices/next-number").catch(() => null),
    ]).then(([settingsRes, nextNumRes]) => {
      if (!alive) return;
      const profile = defaultCompanyProfile(settingsRes?.data);
      setCompanyProfile(profile);
      if (!invoice) {
        const number = nextNumRes?.invoice_number || `INV-${new Date().getFullYear()}-0001`;
        setForm(buildInvoiceDraft(initialProject, profile, number));
      }
      setLoadingInit(false);
    });
    return () => {
      alive = false;
    };
  }, [invoice, initialProject]);

  const totals = computeInvoiceTotals(form);

  const patch = (next: Partial<AdminInvoice>) => {
    setSavedNotice("");
    setForm((prev) => ({ ...prev, ...next }));
  };

  const applyProject = (projectIdStr: string) => {
    if (!projectIdStr) {
      patch({ project_id: null });
      return;
    }
    const found = projects.find((p) => String(p.id) === projectIdStr);
    if (!found) return;
    const drafted = buildInvoiceDraft(found, companyProfile, form.invoice_number);
    setForm((prev) => ({
      ...drafted,
      id: prev.id,
      invoice_number: prev.invoice_number || drafted.invoice_number,
      issue_date: prev.issue_date || drafted.issue_date,
      due_date: prev.due_date || drafted.due_date,
    }));
    setSavedNotice("");
  };

  const updateItem = (idx: number, changes: Partial<InvoiceLineItem>) => {
    setSavedNotice("");
    setForm((prev) => {
      const items = prev.items.map((item, i) => {
        if (i !== idx) return item;
        const merged = { ...item, ...changes };
        return { ...merged, amount: Math.round((Number(merged.quantity) || 0) * (Number(merged.unit_price) || 0) * 100) / 100 };
      });
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setSavedNotice("");
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, unit_price: 0, amount: 0 }],
    }));
  };

  const removeItem = (idx: number) => {
    setSavedNotice("");
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  };

  const setPaidWithStatus = (amount: number) => {
    const cleanAmt = Math.max(0, Math.round(amount * 100) / 100);
    const nextStatus =
      totals.total_amount > 0 && cleanAmt >= totals.total_amount
        ? "Paid"
        : cleanAmt > 0
          ? "Partial"
          : "Unpaid";
    patch({ amount_paid: cleanAmt, status: nextStatus });
  };

  async function saveInvoice(andPrint = false) {
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, ...totals, sync_project: syncProject };
      const saved = form.id
        ? await adminFetch<AdminInvoice>(`/invoices/${form.id}`, { method: "PUT", body: payload })
        : await adminFetch<AdminInvoice>("/invoices", { method: "POST", body: payload });
      setForm(saved);
      onSaved(saved);
      setSavedNotice("Invoice saved.");
      if (andPrint) {
        setMode("preview");
        printInvoiceDocument(saved);
      }
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void saveInvoice(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 pt-6 sm:p-6">
      <div className="my-auto flex w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f7f8fa] shadow-xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {form.id ? `Invoice ${form.invoice_number}` : "Create Invoice"}
            </h3>
            <p className="text-xs text-slate-500">
              Edit details, record initial or partial payments, and print or save as PDF.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-medium transition ${
                  mode === "edit" ? "bg-[var(--accent)] text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-medium transition ${
                  mode === "preview" ? "bg-[var(--accent)] text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Eye size={13} /> Preview &amp; Print
              </button>
            </div>
            <button
              type="button"
              aria-label="Close invoice popup"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        {loadingInit ? (
          <div className="py-16 text-center text-sm text-slate-500">Preparing invoice…</div>
        ) : mode === "preview" ? (
          <div className="max-h-[75vh] overflow-y-auto p-4 sm:p-6">
            <InvoicePreviewSheet invoice={{ ...form, ...totals }} />
          </div>
        ) : (
          <form id="invoice-edit-form" onSubmit={handleSubmit} className="max-h-[75vh] space-y-5 overflow-y-auto p-4 sm:p-6">
            {/* Link / auto-fill from Project */}
            {projects.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[220px] flex-1">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Linked Project (auto-fills customer, costs &amp; payments)
                    </label>
                    <select
                      className={inputCls}
                      value={form.project_id ?? ""}
                      onChange={(e) => applyProject(e.target.value)}
                    >
                      <option value="">— Standalone / Custom Invoice —</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} {p.client ? `(${p.client})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  {form.project_id && (
                    <label className="flex items-center gap-2 pb-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[var(--accent)]"
                        checked={syncProject}
                        onChange={(e) => setSyncProject(e.target.checked)}
                      />
                      Also update project&apos;s paid amount when saving
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* Invoice Metadata */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Invoice Details</h4>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Invoice Number *</label>
                  <input
                    className={inputCls}
                    required
                    value={form.invoice_number}
                    onChange={(e) => patch({ invoice_number: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Issue Date *</label>
                  <input
                    type="date"
                    className={inputCls}
                    required
                    value={form.issue_date}
                    onChange={(e) => patch({ issue_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Due Date</label>
                  <input
                    type="date"
                    className={inputCls}
                    value={form.due_date}
                    onChange={(e) => patch({ due_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
                  <select className={inputCls} value={form.status} onChange={(e) => patch({ status: e.target.value })}>
                    {INVOICE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Currency</label>
                  <select className={inputCls} value={form.currency} onChange={(e) => patch({ currency: e.target.value })}>
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Payment Method</label>
                  <select
                    className={inputCls}
                    value={form.payment_method}
                    onChange={(e) => patch({ payment_method: e.target.value })}
                  >
                    <option value="">Select method</option>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Customer / Bill To Details */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Customer Details (Bill To)</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Customer Name</label>
                  <input
                    className={inputCls}
                    placeholder="e.g. Nimal Perera"
                    value={form.customer_name}
                    onChange={(e) => patch({ customer_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Company / Business Name</label>
                  <input
                    className={inputCls}
                    placeholder="e.g. Ceylon Retail Pvt Ltd"
                    value={form.customer_company}
                    onChange={(e) => patch({ customer_company: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Customer Email</label>
                  <input
                    type="email"
                    className={inputCls}
                    placeholder="client@company.com"
                    value={form.customer_email}
                    onChange={(e) => patch({ customer_email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Customer Phone</label>
                  <input
                    className={inputCls}
                    placeholder="+94 77 123 4567"
                    value={form.customer_phone}
                    onChange={(e) => patch({ customer_phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Project Title</label>
                  <input
                    className={inputCls}
                    placeholder="e.g. Company Website & Booking Portal"
                    value={form.project_title}
                    onChange={(e) => patch({ project_title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Billing Address</label>
                  <input
                    className={inputCls}
                    placeholder="Street, City, Country"
                    value={form.customer_address}
                    onChange={(e) => patch({ customer_address: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Our Company Details (collapsible, pre-filled from Site Settings) */}
            <div className="rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setCompanyOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Building2 size={16} className="shrink-0 text-[var(--accent)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Our Company Details</span>
                  <span className="truncate text-xs text-slate-400">
                    ({form.company_name} · {form.company_email || form.company_phone || "Edit details"})
                  </span>
                </div>
                {companyOpen ? <ChevronDown size={16} className="text-slate-500" /> : <ChevronRight size={16} className="text-slate-500" />}
              </button>
              {companyOpen && (
                <div className="grid gap-3 border-t border-slate-200 p-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Company Name</label>
                    <input className={inputCls} value={form.company_name} onChange={(e) => patch({ company_name: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Tagline</label>
                    <input className={inputCls} value={form.company_tagline} onChange={(e) => patch({ company_tagline: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                    <input className={inputCls} value={form.company_email} onChange={(e) => patch({ company_email: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Phone</label>
                    <input className={inputCls} value={form.company_phone} onChange={(e) => patch({ company_phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Address</label>
                    <input className={inputCls} value={form.company_address} onChange={(e) => patch({ company_address: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Website</label>
                    <input className={inputCls} value={form.company_website} onChange={(e) => patch({ company_website: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Bank / Payment Details (printed on invoice)</label>
                    <textarea
                      className={inputCls}
                      rows={3}
                      placeholder={"Bank: Commercial Bank\nAccount Name: Techtitude Labs\nAccount No: 1234567890\nBranch: Thihariya"}
                      value={form.company_bank_details}
                      onChange={(e) => patch({ company_bank_details: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Cost Breakdown / Line Items</h4>
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  <Plus size={14} /> Add item
                </button>
              </div>
              <div className="space-y-2">
                <div className="hidden grid-cols-[1fr_76px_130px_130px_32px] gap-2 text-[11px] font-medium text-slate-500 sm:grid">
                  <span>Description</span>
                  <span className="text-right">Qty</span>
                  <span className="text-right">Unit Price ({form.currency})</span>
                  <span className="text-right">Amount</span>
                  <span />
                </div>
                {form.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 rounded-md border border-slate-100 bg-slate-50/50 p-2 sm:grid-cols-[1fr_76px_130px_130px_32px] sm:items-center sm:border-0 sm:bg-transparent sm:p-0">
                    <input
                      className={inputCls}
                      placeholder="e.g. Website Development, Domain (.com)..."
                      value={item.description}
                      onChange={(e) => updateItem(idx, { description: e.target.value })}
                    />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} text-right tabular-nums`}
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                    />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} text-right tabular-nums`}
                      value={item.unit_price}
                      onChange={(e) => updateItem(idx, { unit_price: Number(e.target.value) })}
                    />
                    <div className="px-2 text-right text-sm font-semibold text-slate-800 tabular-nums">
                      {formatMoney((Number(item.quantity) || 0) * (Number(item.unit_price) || 0), form.currency)}
                    </div>
                    <button
                      type="button"
                      title="Remove item"
                      onClick={() => removeItem(idx)}
                      className="justify-self-end rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Payments, Totals & Notes */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Notes &amp; Terms</h4>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Notes</label>
                  <textarea
                    className={inputCls}
                    rows={3}
                    value={form.notes}
                    onChange={(e) => patch({ notes: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Payment Terms</label>
                  <textarea
                    className={inputCls}
                    rows={2}
                    value={form.terms}
                    onChange={(e) => patch({ terms: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Totals &amp; Payment</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Discount ({form.currency})</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} text-right tabular-nums`}
                      value={form.discount}
                      onChange={(e) => patch({ discount: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Tax (%)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} text-right tabular-nums`}
                      value={form.tax_rate}
                      onChange={(e) => patch({ tax_rate: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-600">
                      Amount Paid / Initial Payment ({form.currency})
                    </label>
                    <div className="flex gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setPaidWithStatus(totals.total_amount / 2)}
                        className="text-[var(--accent)] hover:underline"
                      >
                        50%
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaidWithStatus(totals.total_amount)}
                        className="text-emerald-700 hover:underline"
                      >
                        Full paid
                      </button>
                    </div>
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className={`${inputCls} text-right font-semibold tabular-nums`}
                    value={form.amount_paid}
                    onChange={(e) => setPaidWithStatus(Number(e.target.value))}
                  />
                </div>

                <dl className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <dt>Subtotal</dt>
                    <dd className="tabular-nums">{formatMoney(totals.subtotal, form.currency)}</dd>
                  </div>
                  {totals.tax_amount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <dt>Tax</dt>
                      <dd className="tabular-nums">{formatMoney(totals.tax_amount, form.currency)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 font-semibold text-slate-900">
                    <dt>Total Amount</dt>
                    <dd className="tabular-nums">{formatMoney(totals.total_amount, form.currency)}</dd>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <dt>Paid</dt>
                    <dd className="tabular-nums">- {formatMoney(totals.amount_paid, form.currency)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-[var(--accent)]">
                    <dt>Balance Due</dt>
                    <dd className="tabular-nums">{formatMoney(totals.balance_due, form.currency)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </form>
        )}

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
          <div className="min-w-0 flex-1 text-xs sm:text-sm">
            {error ? (
              <span className="font-medium text-red-600">{error}</span>
            ) : savedNotice ? (
              <span className="font-medium text-emerald-700">✓ {savedNotice}</span>
            ) : (
              <span className="text-slate-500 tabular-nums">
                Total: <strong className="text-slate-800">{formatMoney(totals.total_amount, form.currency)}</strong> · Paid:{" "}
                <strong className="text-emerald-700">{formatMoney(totals.amount_paid, form.currency)}</strong> · Balance:{" "}
                <strong className="text-[var(--accent)]">{formatMoney(totals.balance_due, form.currency)}</strong>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onClose} className={btnGhost}>
              Close
            </button>
            {mode === "preview" ? (
              <>
                <button type="button" disabled={saving} onClick={() => void saveInvoice(false)} className={btnGhost}>
                  <Save size={15} /> {saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => printInvoiceDocument({ ...form, ...totals })}
                  className={btnPrimary}
                >
                  <Printer size={15} /> Print / Save PDF
                </button>
              </>
            ) : (
              <>
                <button type="submit" form="invoice-edit-form" disabled={saving} className={btnGhost}>
                  <Save size={15} /> {saving ? "Saving…" : form.id ? "Update Invoice" : "Save Invoice"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveInvoice(true)}
                  className={btnPrimary}
                >
                  <Printer size={15} /> {saving ? "Saving…" : "Save & Print"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
