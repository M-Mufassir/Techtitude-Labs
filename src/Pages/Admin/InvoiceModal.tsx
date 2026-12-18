import { useEffect, useState, type FormEvent } from "react";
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
import { btnGhost, btnPrimary } from "./styles";

const escHtml = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const statusBadgeCls: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Unpaid: "bg-slate-100 text-slate-700 border-slate-300",
  Overdue: "bg-red-50 text-red-700 border-red-200",
  Draft: "bg-slate-50 text-slate-500 border-slate-200",
  Cancelled: "bg-slate-100 text-slate-400 border-slate-200 line-through",
};

const statusPrintColor: Record<string, { bg: string; fg: string; border: string }> = {
  Paid: { bg: "#ecfdf5", fg: "#047857", border: "#a7f3d0" },
  Partial: { bg: "#fffbeb", fg: "#b45309", border: "#fde68a" },
  Unpaid: { bg: "#f1f5f9", fg: "#334155", border: "#cbd5e1" },
  Overdue: { bg: "#fef2f2", fg: "#b91c1c", border: "#fecaca" },
  Draft: { bg: "#f8fafc", fg: "#64748b", border: "#e2e8f0" },
  Cancelled: { bg: "#f1f5f9", fg: "#94a3b8", border: "#cbd5e1" },
};

/** Builds a clean standalone A4 HTML document and prints it through a hidden iframe (no popup blocker, no admin chrome). */
// eslint-disable-next-line react-refresh/only-export-components
export function printInvoiceDocument(invoice: AdminInvoice) {
  const totals = computeInvoiceTotals(invoice);
  const absLogo = new URL(logoImg, window.location.origin).href;
  const st = statusPrintColor[invoice.status] ?? statusPrintColor.Unpaid;
  const fileTitle = [invoice.invoice_number, invoice.customer_company || invoice.customer_name || invoice.project_title]
    .filter(Boolean)
    .join(" - ");

  const itemRows = totals.items
    .map(
      (item, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <td>${escHtml(item.description || "Service")}</td>
        <td class="num">${escHtml(item.quantity)}</td>
        <td class="num">${escHtml(formatMoney(item.unit_price, invoice.currency))}</td>
        <td class="num strong">${escHtml(formatMoney(item.amount, invoice.currency))}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(fileTitle || "Invoice")}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #fff;
      font-size: 13px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet { max-width: 780px; margin: 0 auto; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 20px; border-bottom: 3px solid #253995; }
    .brand-logo { height: 48px; width: auto; object-fit: contain; margin-bottom: 8px; display: block; }
    .company-name { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; }
    .company-tag { font-size: 12px; color: #475569; margin: 2px 0 8px; }
    .company-meta { font-size: 11.5px; color: #475569; white-space: pre-line; line-height: 1.55; }
    .inv-head { text-align: right; }
    .inv-title { font-size: 28px; font-weight: 800; letter-spacing: 0.06em; color: #253995; margin: 0; line-height: 1.1; }
    .inv-num { font-size: 14px; font-weight: 600; color: #0f172a; margin-top: 4px; }
    .badge {
      display: inline-block;
      margin-top: 8px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      background: ${st.bg};
      color: ${st.fg};
      border: 1px solid ${st.border};
    }
    .dates { margin-top: 10px; font-size: 12px; color: #475569; }
    .dates div { margin-top: 2px; }
    .dates strong { color: #0f172a; }
    .parties { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 20px; margin-top: 20px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; }
    .box-label { font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; margin: 0 0 6px; }
    .client-name { font-size: 15px; font-weight: 700; color: #0f172a; margin: 0; }
    .client-company { font-size: 13px; font-weight: 600; color: #334155; margin-top: 2px; }
    .client-meta { font-size: 12px; color: #475569; margin-top: 6px; white-space: pre-line; line-height: 1.55; }
    .kv { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; padding: 3px 0; }
    .kv span { color: #64748b; }
    .kv strong { color: #0f172a; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-top: 22px; }
    thead th {
      background: #253995;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 10px 12px;
      text-align: left;
    }
    thead th:first-child { border-top-left-radius: 8px; }
    thead th:last-child { border-top-right-radius: 8px; }
    thead th.num, tbody td.num { text-align: right; font-variant-numeric: tabular-nums; }
    tbody td { padding: 11px 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    tbody tr:nth-child(even) td { background: #f8fafc; }
    tbody td.strong { font-weight: 600; }
    .bottom { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 24px; margin-top: 22px; align-items: start; }
    .notes-block { font-size: 12px; color: #475569; }
    .notes-section { margin-bottom: 12px; }
    .notes-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #334155; margin: 0 0 4px; }
    .notes-body { white-space: pre-line; margin: 0; }
    .totals { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    .tot-row { display: flex; justify-content: space-between; padding: 9px 14px; font-size: 12.5px; border-bottom: 1px solid #f1f5f9; font-variant-numeric: tabular-nums; }
    .tot-row.grand { background: #f8fafc; font-weight: 700; font-size: 14px; color: #0f172a; border-bottom: 1px solid #e2e8f0; }
    .tot-row.paid { color: #047857; font-weight: 600; }
    .tot-row.balance { background: #253995; color: #fff; font-weight: 700; font-size: 15px; border-bottom: none; padding: 12px 14px; }
    .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <img src="${escHtml(absLogo)}" alt="${escHtml(invoice.company_name)}" class="brand-logo" />
        <h1 class="company-name">${escHtml(invoice.company_name || "Techtitude Labs")}</h1>
        ${invoice.company_tagline ? `<p class="company-tag">${escHtml(invoice.company_tagline)}</p>` : ""}
        <div class="company-meta">${escHtml(
          [invoice.company_address, invoice.company_phone, invoice.company_email, invoice.company_website]
            .filter(Boolean)
            .join("\n"),
        )}</div>
      </div>
      <div class="inv-head">
        <p class="inv-title">INVOICE</p>
        <div class="inv-num">#${escHtml(invoice.invoice_number)}</div>
        <span class="badge">${escHtml(invoice.status)}</span>
        <div class="dates">
          <div>Issue Date: <strong>${escHtml(invoice.issue_date)}</strong></div>
          ${invoice.due_date ? `<div>Due Date: <strong>${escHtml(invoice.due_date)}</strong></div>` : ""}
        </div>
      </div>
    </div>

    <div class="parties">
      <div class="box">
        <p class="box-label">Bill To</p>
        <p class="client-name">${escHtml(invoice.customer_name || invoice.customer_company || "Valued Client")}</p>
        ${invoice.customer_company && invoice.customer_company !== invoice.customer_name ? `<div class="client-company">${escHtml(invoice.customer_company)}</div>` : ""}
        <div class="client-meta">${escHtml(
          [invoice.customer_address, invoice.customer_phone, invoice.customer_email].filter(Boolean).join("\n"),
        )}</div>
      </div>
      <div class="box">
        <p class="box-label">Project &amp; Payment</p>
        ${invoice.project_title ? `<div class="kv"><span>Project</span><strong>${escHtml(invoice.project_title)}</strong></div>` : ""}
        <div class="kv"><span>Currency</span><strong>${escHtml(invoice.currency)}</strong></div>
        ${invoice.payment_method ? `<div class="kv"><span>Method</span><strong>${escHtml(invoice.payment_method)}</strong></div>` : ""}
        <div class="kv"><span>Balance Due</span><strong>${escHtml(formatMoney(totals.balance_due, invoice.currency))}</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="num" style="width: 38px;">#</th>
          <th>Description</th>
          <th class="num" style="width: 72px;">Qty</th>
          <th class="num" style="width: 135px;">Unit Price</th>
          <th class="num" style="width: 145px;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div class="bottom">
      <div class="notes-block">
        ${
          invoice.company_bank_details
            ? `<div class="notes-section"><p class="notes-title">Bank / Payment Details</p><p class="notes-body">${escHtml(invoice.company_bank_details)}</p></div>`
            : ""
        }
        ${
          invoice.notes
            ? `<div class="notes-section"><p class="notes-title">Notes</p><p class="notes-body">${escHtml(invoice.notes)}</p></div>`
            : ""
        }
        ${
          invoice.terms
            ? `<div class="notes-section"><p class="notes-title">Terms</p><p class="notes-body">${escHtml(invoice.terms)}</p></div>`
            : ""
        }
      </div>
      <div class="totals">
        <div class="tot-row"><span>Subtotal</span><span>${escHtml(formatMoney(totals.subtotal, invoice.currency))}</span></div>
        ${totals.discount > 0 ? `<div class="tot-row"><span>Discount</span><span>- ${escHtml(formatMoney(totals.discount, invoice.currency))}</span></div>` : ""}
        ${totals.tax_rate > 0 ? `<div class="tot-row"><span>Tax (${escHtml(totals.tax_rate)}%)</span><span>${escHtml(formatMoney(totals.tax_amount, invoice.currency))}</span></div>` : ""}
        <div class="tot-row grand"><span>Total Amount</span><span>${escHtml(formatMoney(totals.total_amount, invoice.currency))}</span></div>
        <div class="tot-row paid"><span>Amount Paid</span><span>- ${escHtml(formatMoney(totals.amount_paid, invoice.currency))}</span></div>
        <div class="tot-row balance"><span>Balance Due</span><span>${escHtml(formatMoney(totals.balance_due, invoice.currency))}</span></div>
      </div>
    </div>

    <div class="footer">
      ${escHtml(invoice.company_name || "Techtitude Labs")}${invoice.company_website ? ` · ${escHtml(invoice.company_website)}` : ""}${invoice.company_email ? ` · ${escHtml(invoice.company_email)}` : ""}
    </div>
  </div>
</body>
</html>`;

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

/** Visual invoice preview sheet shown inside the Preview & Print tab. */
function InvoicePreviewSheet({ invoice }: { invoice: AdminInvoice }) {
  const totals = computeInvoiceTotals(invoice);
  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[var(--accent)] pb-5">
        <div>
          <img src={logoImg} alt={invoice.company_name} className="mb-2 h-11 w-auto object-contain" />
          <h4 className="text-lg font-bold text-slate-900">{invoice.company_name || "Techtitude Labs"}</h4>
          {invoice.company_tagline && <p className="text-xs text-slate-500">{invoice.company_tagline}</p>}
          <div className="mt-2 space-y-0.5 whitespace-pre-line text-xs text-slate-600">
            {[invoice.company_address, invoice.company_phone, invoice.company_email, invoice.company_website]
              .filter(Boolean)
              .map((line, i) => (
                <p key={i}>{line}</p>
              ))}
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-2xl font-extrabold tracking-wider text-[var(--accent)]">INVOICE</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">#{invoice.invoice_number || "DRAFT"}</p>
          <span
            className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${statusBadgeCls[invoice.status] ?? statusBadgeCls.Unpaid}`}
          >
            {invoice.status}
          </span>
          <div className="mt-3 space-y-0.5 text-xs text-slate-600">
            <p>
              Issue Date: <strong className="text-slate-900">{invoice.issue_date}</strong>
            </p>
            {invoice.due_date && (
              <p>
                Due Date: <strong className="text-slate-900">{invoice.due_date}</strong>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Bill To</p>
          <p className="mt-1 text-base font-bold text-slate-900">
            {invoice.customer_name || invoice.customer_company || "Valued Client"}
          </p>
          {invoice.customer_company && invoice.customer_company !== invoice.customer_name && (
            <p className="text-sm font-medium text-slate-700">{invoice.customer_company}</p>
          )}
          <div className="mt-2 space-y-0.5 whitespace-pre-line text-xs text-slate-600">
            {[invoice.customer_address, invoice.customer_phone, invoice.customer_email].filter(Boolean).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Project &amp; Payment</p>
          <dl className="mt-2 space-y-1.5 text-xs">
            {invoice.project_title && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Project</dt>
                <dd className="text-right font-semibold text-slate-900">{invoice.project_title}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Currency</dt>
              <dd className="font-semibold text-slate-900">{invoice.currency}</dd>
            </div>
            {invoice.payment_method && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Payment method</dt>
                <dd className="font-semibold text-slate-900">{invoice.payment_method}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5">
              <dt className="text-slate-500">Balance due</dt>
              <dd className="font-bold text-[var(--accent)] tabular-nums">
                {formatMoney(totals.balance_due, invoice.currency)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[var(--accent)] text-[11px] uppercase tracking-wider text-white">
            <tr>
              <th className="w-10 px-3 py-2.5 text-right font-semibold">#</th>
              <th className="px-3 py-2.5 font-semibold">Description</th>
              <th className="w-16 px-3 py-2.5 text-right font-semibold">Qty</th>
              <th className="w-32 px-3 py-2.5 text-right font-semibold">Unit Price</th>
              <th className="w-36 px-3 py-2.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {totals.items.map((item, idx) => (
              <tr key={idx} className={idx % 2 === 1 ? "bg-slate-50/70" : ""}>
                <td className="px-3 py-2.5 text-right text-slate-500 tabular-nums">{idx + 1}</td>
                <td className="px-3 py-2.5 text-slate-800">{item.description || "Service"}</td>
                <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">{item.quantity}</td>
                <td className="px-3 py-2.5 text-right text-slate-700 tabular-nums">
                  {formatMoney(item.unit_price, invoice.currency)}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                  {formatMoney(item.amount, invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3 text-xs text-slate-600">
          {invoice.company_bank_details && (
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-700">Bank / Payment Details</p>
              <p className="mt-1 whitespace-pre-line">{invoice.company_bank_details}</p>
            </div>
          )}
          {invoice.notes && (
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-700">Notes</p>
              <p className="mt-1 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <p className="font-bold uppercase tracking-wider text-slate-700">Terms</p>
              <p className="mt-1 whitespace-pre-line">{invoice.terms}</p>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 text-sm">
          <div className="flex justify-between border-b border-slate-100 px-4 py-2 text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(totals.subtotal, invoice.currency)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between border-b border-slate-100 px-4 py-2 text-slate-600">
              <span>Discount</span>
              <span className="tabular-nums">- {formatMoney(totals.discount, invoice.currency)}</span>
            </div>
          )}
          {totals.tax_rate > 0 && (
            <div className="flex justify-between border-b border-slate-100 px-4 py-2 text-slate-600">
              <span>Tax ({totals.tax_rate}%)</span>
              <span className="tabular-nums">{formatMoney(totals.tax_amount, invoice.currency)}</span>
            </div>
          )}
          <div className="flex justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 font-bold text-slate-900">
            <span>Total Amount</span>
            <span className="tabular-nums">{formatMoney(totals.total_amount, invoice.currency)}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 px-4 py-2 font-semibold text-emerald-700">
            <span>Amount Paid</span>
            <span className="tabular-nums">- {formatMoney(totals.amount_paid, invoice.currency)}</span>
          </div>
          <div className="flex justify-between bg-[var(--accent)] px-4 py-3 text-base font-bold text-white">
            <span>Balance Due</span>
            <span className="tabular-nums">{formatMoney(totals.balance_due, invoice.currency)}</span>
          </div>
        </div>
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
