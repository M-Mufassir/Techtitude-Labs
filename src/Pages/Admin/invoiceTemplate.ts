import { computeInvoiceTotals, formatMoney, type AdminInvoice } from "./billingTypes";

const escHtml = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** "2026-12-18" → "18 Dec 2026". Anything unparseable is returned as typed. */
export function formatInvoiceDate(iso: string) {
  const date = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const statusColor: Record<string, string> = {
  Paid: "#047857",
  Partial: "#b45309",
  Unpaid: "#334155",
  Overdue: "#b91c1c",
  Draft: "#64748b",
  Cancelled: "#94a3b8",
};

/**
 * Standalone A4 invoice document.
 * `@page { margin: 0 }` leaves the browser no room to print its own URL / date / page-number
 * header and footer. The page margins come from the layout table instead: its thead and tfoot
 * spacers repeat on every page, so long invoices keep their margins too.
 */
export function buildInvoiceHtml(invoice: AdminInvoice, logoUrl: string) {
  const totals = computeInvoiceTotals(invoice);
  const money = (n: number) => escHtml(formatMoney(n, invoice.currency));
  const company = invoice.company_name || "Techtitude Labs";
  const lines = (values: (string | undefined)[]) => escHtml(values.filter(Boolean).join("\n"));
  const fileTitle = [invoice.invoice_number, invoice.customer_company || invoice.customer_name || invoice.project_title]
    .filter(Boolean)
    .join(" - ");

  const itemRows = totals.items
    .map(
      (item, idx) => `
          <tr>
            <td class="idx">${idx + 1}</td>
            <td>${escHtml(item.description || "Service")}</td>
            <td class="num">${escHtml(item.quantity)}</td>
            <td class="num">${money(item.unit_price)}</td>
            <td class="num amount">${money(item.amount)}</td>
          </tr>`,
    )
    .join("");

  const note = (title: string, body: string) =>
    body ? `<div class="note"><p class="label">${title}</p><p class="note-body">${escHtml(body)}</p></div>` : "";

  const meta = (label: string, value: string) =>
    value ? `<div><p class="label">${label}</p><p class="meta-value">${value}</p></div>` : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(fileTitle || "Invoice")}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    p { margin: 0; }
    body {
      margin: 0;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #fff;
      font-size: 12px;
      line-height: 1.55;
      font-variant-numeric: tabular-nums;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    table { width: 100%; border-collapse: collapse; }
    .page > thead td { height: 16mm; padding: 0; vertical-align: top; }
    .page > thead td div { height: 4mm; background: #253995; }
    .page > tfoot td { height: 12mm; padding: 0; }
    /* fixed, so it sits on the bottom edge of every printed page, matching the top band */
    .bottom-band { position: fixed; left: 0; right: 0; bottom: 0; height: 4mm; background: #253995; }
    .page > tbody > tr > td { padding: 0 16mm; }
    .sheet { display: flex; flex-direction: column; min-height: 262mm; }
    .label { font-size: 9.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #64748b; }

    .top { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
    .logo { height: 58px; width: auto; max-width: 260px; object-fit: contain; object-position: left; }
    .title { font-size: 34px; font-weight: 300; letter-spacing: 0.22em; color: #253995; line-height: 1; text-align: right; }
    .number { margin-top: 8px; font-size: 13px; font-weight: 600; text-align: right; }

    .meta { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 22px; padding: 12px 0; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; }
    .meta-value { margin-top: 3px; font-size: 12.5px; font-weight: 600; }

    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 22px; }
    .party-name { margin-top: 6px; font-size: 14px; font-weight: 700; }
    .party-sub { font-weight: 600; color: #334155; }
    .party-meta { margin-top: 3px; color: #475569; white-space: pre-line; }
    .project { margin-top: 22px; padding: 10px 14px; background: #f1f4fb; border-left: 3px solid #253995; }
    .project strong { margin-left: 8px; font-size: 12.5px; }

    .items { margin-top: 22px; }
    .items th { padding: 0 8px 8px; border-bottom: 2px solid #253995; font-size: 9.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #253995; text-align: left; }
    .items td { padding: 11px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .items tr { break-inside: avoid; }
    .items .idx { width: 34px; color: #94a3b8; }
    .items .num { text-align: right; white-space: nowrap; }
    .items .amount { font-weight: 600; }

    .summary { display: flex; justify-content: flex-end; margin-top: 14px; break-inside: avoid; }
    .totals { width: 300px; }
    .row { display: flex; justify-content: space-between; gap: 16px; padding: 6px 12px; color: #475569; }
    .row.total { margin-top: 4px; border-top: 1px solid #cbd5e1; padding-top: 9px; font-size: 13.5px; font-weight: 700; color: #0f172a; }
    .row.due { margin-top: 6px; padding: 11px 12px; background: #253995; color: #fff; font-size: 15px; font-weight: 700; }

    .notes { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 32px; }
    .note-body { margin-top: 5px; color: #475569; white-space: pre-line; }

    .closing { margin-top: auto; padding-top: 28px; break-inside: avoid; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 10.5px; color: #64748b; }
    .footer strong { display: block; margin-bottom: 2px; font-size: 11.5px; color: #253995; }
  </style>
</head>
<body>
  <table class="page">
    <thead><tr><td><div></div></td></tr></thead>
    <tfoot><tr><td></td></tr></tfoot>
    <tbody><tr><td>
      <div class="sheet">
        <div class="top">
          <img src="${escHtml(logoUrl)}" alt="${escHtml(company)}" class="logo" />
          <div>
            <p class="title">INVOICE</p>
            <p class="number">${escHtml(invoice.invoice_number || "DRAFT")}</p>
          </div>
        </div>

        <div class="meta">
          ${meta("Issue date", escHtml(formatInvoiceDate(invoice.issue_date)))}
          ${meta("Due date", invoice.due_date ? escHtml(formatInvoiceDate(invoice.due_date)) : "")}
          ${meta("Status", `<span style="color:${statusColor[invoice.status] ?? statusColor.Unpaid}">${escHtml(invoice.status)}</span>`)}
          ${meta("Payment method", escHtml(invoice.payment_method))}
        </div>

        <div class="parties">
          <div>
            <p class="label">From</p>
            <p class="party-name">${escHtml(company)}</p>
            <p class="party-meta">${lines([invoice.company_tagline, invoice.company_address, invoice.company_phone, invoice.company_email, invoice.company_website])}</p>
          </div>
          <div>
            <p class="label">Bill to</p>
            <p class="party-name">${escHtml(invoice.customer_name || invoice.customer_company || "Valued Client")}</p>
            ${invoice.customer_company && invoice.customer_company !== invoice.customer_name && invoice.customer_name ? `<p class="party-sub">${escHtml(invoice.customer_company)}</p>` : ""}
            <p class="party-meta">${lines([invoice.customer_address, invoice.customer_phone, invoice.customer_email])}</p>
          </div>
        </div>

        ${invoice.project_title ? `<div class="project"><span class="label">Project</span><strong>${escHtml(invoice.project_title)}</strong></div>` : ""}

        <table class="items">
          <thead>
            <tr>
              <th class="idx">#</th>
              <th>Description</th>
              <th class="num">Qty</th>
              <th class="num">Unit price</th>
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}
          </tbody>
        </table>

        <div class="summary">
          <div class="totals">
            <div class="row"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div>
            ${totals.discount > 0 ? `<div class="row"><span>Discount</span><span>- ${money(totals.discount)}</span></div>` : ""}
            ${totals.tax_rate > 0 ? `<div class="row"><span>Tax (${escHtml(totals.tax_rate)}%)</span><span>${money(totals.tax_amount)}</span></div>` : ""}
            <div class="row total"><span>Total</span><span>${money(totals.total_amount)}</span></div>
            <div class="row"><span>Amount paid</span><span>- ${money(totals.amount_paid)}</span></div>
            <div class="row due"><span>Balance due</span><span>${money(totals.balance_due)}</span></div>
          </div>
        </div>

        <div class="closing">
        <div class="notes">
          ${note("Payment details", invoice.company_bank_details)}
          ${note("Notes", invoice.notes)}
          ${note("Terms", invoice.terms)}
        </div>

        <div class="footer">
          <strong>${escHtml(company)}</strong>
          ${[invoice.company_phone, invoice.company_email, invoice.company_website].filter(Boolean).map(escHtml).join(" &middot; ")}
        </div>
        </div>
      </div>
    </td></tr></tbody>
  </table>
  <div class="bottom-band"></div>
</body>
</html>`;
}
