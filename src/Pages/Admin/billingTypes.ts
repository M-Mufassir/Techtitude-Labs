import { siteSettingsDefaults } from "../../data/content";

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectPayment {
  id: string;
  date: string;
  amount: number;
  method: string;
  note: string;
}

export interface AdminProject {
  id: number;
  slug: string;
  client: string;
  title: string;
  description: string;
  category: string;
  url: string;
  metrics: ProjectMetric[];
  stack: string[];
  images: string[];
  company_logo: string;
  customer_name: string;
  customer_role: string;
  customer_image: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  review_text: string;
  review_rating: number;
  project_status: string;
  show_in_portfolio: number | boolean;
  show_in_clients: number | boolean;
  show_in_reviews: number | boolean;
  currency: string;
  project_cost: number;
  domain_name: string;
  domain_cost: number;
  hosting_cost: number;
  other_cost: number;
  initial_payment: number;
  payments: ProjectPayment[];
  balance: number;
  cost_notes: string;
  sort_order: number;
  published: number | boolean;
  created_at?: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface AdminInvoice {
  id?: number;
  project_id: number | null;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  status: string;
  currency: string;
  project_title: string;
  company_name: string;
  company_tagline: string;
  company_email: string;
  company_phone: string;
  company_address: string;
  company_website: string;
  company_bank_details: string;
  customer_name: string;
  customer_company: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  items: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  payment_method: string;
  notes: string;
  terms: string;
  created_at?: string;
  updated_at?: string;
}

export interface CompanyBillingProfile {
  companyName: string;
  companyTagline: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  bankDetails: string;
}

export const CURRENCIES = ["LKR", "USD", "GBP", "EUR", "AUD", "CAD", "AED", "SGD"] as const;
export const PROJECT_STATUSES = ["Lead", "In Progress", "Completed", "Maintenance", "On Hold"] as const;
export const INVOICE_STATUSES = ["Draft", "Unpaid", "Partial", "Paid", "Overdue", "Cancelled"] as const;
export const PAYMENT_METHODS = ["Bank Transfer", "Cash", "Card", "Online Transfer", "Cheque", "Other"] as const;

export const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;

export function todayLocal() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Colombo" }).slice(0, 10);
}

export function addDays(isoDate: string, days: number) {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export function slugifyTitle(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || ""
  );
}

export function formatMoney(amount: number, currency = "LKR", decimals = 2) {
  const n = Number(amount) || 0;
  const formatted = n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${currency || "LKR"} ${formatted}`;
}

export function computeProjectFinancials(p: {
  project_cost?: number;
  domain_cost?: number;
  hosting_cost?: number;
  other_cost?: number;
  initial_payment?: number;
  payments?: ProjectPayment[];
}) {
  const projectCost = Math.max(0, round2(Number(p.project_cost) || 0));
  const domainCost = Math.max(0, round2(Number(p.domain_cost) || 0));
  const hostingCost = Math.max(0, round2(Number(p.hosting_cost) || 0));
  const otherCost = Math.max(0, round2(Number(p.other_cost) || 0));
  const totalCost = round2(projectCost + domainCost + hostingCost + otherCost);
  const initialPayment = Math.max(0, round2(Number(p.initial_payment) || 0));
  const extraPaid = round2(
    (Array.isArray(p.payments) ? p.payments : []).reduce((s, item) => s + Math.max(0, Number(item?.amount) || 0), 0),
  );
  const totalPaid = round2(initialPayment + extraPaid);
  const balance = Math.max(0, round2(totalCost - totalPaid));
  return { projectCost, domainCost, hostingCost, otherCost, totalCost, initialPayment, extraPaid, totalPaid, balance };
}

export function computeInvoiceTotals(draft: {
  items: InvoiceLineItem[];
  discount: number;
  tax_rate: number;
  amount_paid: number;
}) {
  const items = draft.items.map((item) => {
    const quantity = Math.max(0, round2(Number(item.quantity) || 0));
    const unit_price = Math.max(0, round2(Number(item.unit_price) || 0));
    return { ...item, quantity, unit_price, amount: round2(quantity * unit_price) };
  });
  const subtotal = round2(items.reduce((s, i) => s + i.amount, 0));
  const discount = Math.max(0, round2(Number(draft.discount) || 0));
  const tax_rate = Math.max(0, round2(Number(draft.tax_rate) || 0));
  const taxable = Math.max(0, round2(subtotal - discount));
  const tax_amount = round2(taxable * (tax_rate / 100));
  const total_amount = round2(taxable + tax_amount);
  const amount_paid = Math.max(0, round2(Number(draft.amount_paid) || 0));
  const balance_due = Math.max(0, round2(total_amount - amount_paid));
  return { items, subtotal, discount, tax_rate, tax_amount, total_amount, amount_paid, balance_due };
}

export function defaultCompanyProfile(settings?: Record<string, unknown> | null): CompanyBillingProfile {
  const s = { ...siteSettingsDefaults, ...(settings ?? {}) };
  return {
    companyName: String(s.companyName || siteSettingsDefaults.companyName),
    companyTagline: String(s.companyTagline || siteSettingsDefaults.companyTagline),
    email: String(s.email || siteSettingsDefaults.email),
    phone: String(s.phone || siteSettingsDefaults.phone),
    address: String(s.address || siteSettingsDefaults.address),
    website: String(s.website || siteSettingsDefaults.website),
    bankDetails: String(s.bankDetails || ""),
  };
}

export function buildInvoiceDraft(
  project: AdminProject | null,
  company: CompanyBillingProfile,
  invoiceNumber: string,
): AdminInvoice {
  const issue = todayLocal();
  const due = addDays(issue, 14);
  const currency = project?.currency || "LKR";
  const items: InvoiceLineItem[] = [];

  if (project) {
    const fin = computeProjectFinancials(project);
    if (fin.projectCost > 0) {
      items.push({
        description: `${project.title} — Project Development`,
        quantity: 1,
        unit_price: fin.projectCost,
        amount: fin.projectCost,
      });
    }
    if (fin.domainCost > 0) {
      items.push({
        description: project.domain_name ? `Domain Registration (${project.domain_name})` : "Domain Registration",
        quantity: 1,
        unit_price: fin.domainCost,
        amount: fin.domainCost,
      });
    }
    if (fin.hostingCost > 0) {
      items.push({
        description: "Hosting & Server Setup",
        quantity: 1,
        unit_price: fin.hostingCost,
        amount: fin.hostingCost,
      });
    }
    if (fin.otherCost > 0) {
      items.push({
        description: "Additional Services / Costs",
        quantity: 1,
        unit_price: fin.otherCost,
        amount: fin.otherCost,
      });
    }
    if (items.length === 0) {
      items.push({
        description: `${project.title} — Project Development`,
        quantity: 1,
        unit_price: 0,
        amount: 0,
      });
    }

    const totals = computeInvoiceTotals({ items, discount: 0, tax_rate: 0, amount_paid: fin.totalPaid });
    const status =
      totals.total_amount > 0 && totals.balance_due <= 0
        ? "Paid"
        : totals.amount_paid > 0
          ? "Partial"
          : "Unpaid";

    return {
      project_id: project.id,
      invoice_number: invoiceNumber,
      issue_date: issue,
      due_date: due,
      status,
      currency,
      project_title: project.title,
      company_name: company.companyName,
      company_tagline: company.companyTagline,
      company_email: company.email,
      company_phone: company.phone,
      company_address: company.address,
      company_website: company.website,
      company_bank_details: company.bankDetails,
      customer_name: project.customer_name || project.client || "",
      customer_company: project.client || "",
      customer_email: project.customer_email || "",
      customer_phone: project.customer_phone || "",
      customer_address: project.customer_address || "",
      ...totals,
      payment_method: "Bank Transfer",
      notes: "Thank you for working with Techtitude Labs!",
      terms: "Please settle the remaining balance upon final project handover.",
    };
  }

  return {
    project_id: null,
    invoice_number: invoiceNumber,
    issue_date: issue,
    due_date: due,
    status: "Unpaid",
    currency: "LKR",
    project_title: "",
    company_name: company.companyName,
    company_tagline: company.companyTagline,
    company_email: company.email,
    company_phone: company.phone,
    company_address: company.address,
    company_website: company.website,
    company_bank_details: company.bankDetails,
    customer_name: "",
    customer_company: "",
    customer_email: "",
    customer_phone: "",
    customer_address: "",
    items: [{ description: "Software / Website Development", quantity: 1, unit_price: 0, amount: 0 }],
    subtotal: 0,
    discount: 0,
    tax_rate: 0,
    tax_amount: 0,
    total_amount: 0,
    amount_paid: 0,
    balance_due: 0,
    payment_method: "Bank Transfer",
    notes: "Thank you for working with Techtitude Labs!",
    terms: "Please settle the remaining balance upon final project handover.",
  };
}
