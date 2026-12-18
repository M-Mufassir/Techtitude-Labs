import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  FileText,
  Globe,
  Pencil,
  Plus,
  Printer,
  Quote,
  Receipt,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { adminFetch, errMsg } from "./adminApi";
import {
  computeProjectFinancials,
  CURRENCIES,
  formatMoney,
  PAYMENT_METHODS,
  PROJECT_STATUSES,
  slugifyTitle,
  todayLocal,
  type AdminInvoice,
  type AdminProject,
  type ProjectMetric,
  type ProjectPayment,
} from "./billingTypes";
import { ImageField, ImagesField, inputCls } from "./fields";
import InvoiceModal, { printInvoiceDocument } from "./InvoiceModal";
import { btnGhost, btnPrimary, card } from "./styles";

type TabKey = "details" | "customer" | "costs" | "publish";
type FilterKey = "all" | "live" | "draft" | "due" | "paid";

interface ProjectFormState {
  id?: number;
  title: string;
  slug: string;
  client: string;
  category: string;
  url: string;
  description: string;
  metrics: ProjectMetric[];
  stackText: string;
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
  show_in_portfolio: boolean;
  show_in_clients: boolean;
  show_in_reviews: boolean;
  currency: string;
  project_cost: string;
  domain_name: string;
  domain_cost: string;
  hosting_cost: string;
  other_cost: string;
  initial_payment: string;
  payments: ProjectPayment[];
  cost_notes: string;
  sort_order: string;
  published: boolean;
}

function emptyProjectForm(): ProjectFormState {
  return {
    title: "",
    slug: "",
    client: "",
    category: "Web Application",
    url: "",
    description: "",
    metrics: [],
    stackText: "",
    images: [],
    company_logo: "",
    customer_name: "",
    customer_role: "",
    customer_image: "",
    customer_email: "",
    customer_phone: "",
    customer_address: "",
    review_text: "",
    review_rating: 5,
    project_status: "In Progress",
    show_in_portfolio: true,
    show_in_clients: true,
    show_in_reviews: true,
    currency: "LKR",
    project_cost: "0",
    domain_name: "",
    domain_cost: "0",
    hosting_cost: "0",
    other_cost: "0",
    initial_payment: "0",
    payments: [],
    cost_notes: "",
    sort_order: "0",
    published: false,
  };
}

function projectToForm(p: AdminProject): ProjectFormState {
  return {
    id: p.id,
    title: p.title ?? "",
    slug: p.slug ?? "",
    client: p.client ?? "",
    category: p.category ?? "",
    url: p.url ?? "",
    description: p.description ?? "",
    metrics: Array.isArray(p.metrics) ? p.metrics : [],
    stackText: Array.isArray(p.stack) ? p.stack.join(", ") : "",
    images: Array.isArray(p.images) ? p.images : [],
    company_logo: p.company_logo ?? "",
    customer_name: p.customer_name ?? "",
    customer_role: p.customer_role ?? "",
    customer_image: p.customer_image ?? "",
    customer_email: p.customer_email ?? "",
    customer_phone: p.customer_phone ?? "",
    customer_address: p.customer_address ?? "",
    review_text: p.review_text ?? "",
    review_rating: Number(p.review_rating) || 5,
    project_status: p.project_status || "Completed",
    show_in_portfolio: p.show_in_portfolio !== 0 && p.show_in_portfolio !== false,
    show_in_clients: Boolean(p.show_in_clients),
    show_in_reviews: p.show_in_reviews !== 0 && p.show_in_reviews !== false,
    currency: p.currency || "LKR",
    project_cost: String(p.project_cost ?? 0),
    domain_name: p.domain_name ?? "",
    domain_cost: String(p.domain_cost ?? 0),
    hosting_cost: String(p.hosting_cost ?? 0),
    other_cost: String(p.other_cost ?? 0),
    initial_payment: String(p.initial_payment ?? 0),
    payments: Array.isArray(p.payments) ? p.payments : [],
    cost_notes: p.cost_notes ?? "",
    sort_order: String(p.sort_order ?? 0),
    published: Boolean(p.published),
  };
}

function formToPayload(f: ProjectFormState) {
  return {
    title: f.title.trim(),
    slug: f.slug.trim() || slugifyTitle(f.title),
    client: f.client.trim(),
    category: f.category.trim(),
    url: f.url.trim(),
    description: f.description.trim(),
    metrics: f.metrics.filter((m) => m.label.trim() || m.value.trim()),
    stack: f.stackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    images: f.images,
    company_logo: f.company_logo.trim(),
    customer_name: f.customer_name.trim(),
    customer_role: f.customer_role.trim(),
    customer_image: f.customer_image.trim(),
    customer_email: f.customer_email.trim(),
    customer_phone: f.customer_phone.trim(),
    customer_address: f.customer_address.trim(),
    review_text: f.review_text.trim(),
    review_rating: Math.min(5, Math.max(1, Number(f.review_rating) || 5)),
    project_status: f.project_status,
    show_in_portfolio: f.show_in_portfolio,
    show_in_clients: f.show_in_clients,
    show_in_reviews: f.show_in_reviews,
    currency: f.currency || "LKR",
    project_cost: Number(f.project_cost) || 0,
    domain_name: f.domain_name.trim(),
    domain_cost: Number(f.domain_cost) || 0,
    hosting_cost: Number(f.hosting_cost) || 0,
    other_cost: Number(f.other_cost) || 0,
    initial_payment: Number(f.initial_payment) || 0,
    payments: f.payments
      .map((p) => ({
        id: p.id || `pay-${Date.now()}`,
        date: p.date || todayLocal(),
        amount: Math.max(0, Number(p.amount) || 0),
        method: p.method || "Bank Transfer",
        note: (p.note || "").trim(),
      }))
      .filter((p) => p.amount > 0 || p.note),
    cost_notes: f.cost_notes.trim(),
    sort_order: Number(f.sort_order) || 0,
    published: f.published,
  };
}

function summarizeByCurrency(projects: AdminProject[]) {
  const map = new Map<string, { total: number; paid: number; balance: number }>();
  for (const p of projects) {
    const fin = computeProjectFinancials(p);
    if (fin.totalCost === 0 && fin.totalPaid === 0) continue;
    const cur = p.currency || "LKR";
    const prev = map.get(cur) ?? { total: 0, paid: 0, balance: 0 };
    prev.total += fin.totalCost;
    prev.paid += fin.totalPaid;
    prev.balance += fin.balance;
    map.set(cur, prev);
  }
  return Array.from(map.entries());
}

export default function ProjectManager() {
  const [projects, setProjects] = useState<AdminProject[] | null>(null);
  const [invoices, setInvoices] = useState<AdminInvoice[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  // Project create/edit modal state
  const [editing, setEditing] = useState<{ isNew: boolean } | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const [form, setForm] = useState<ProjectFormState>(emptyProjectForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // Project invoices list popup (when a project has existing invoices)
  const [projectInvoicesPopup, setProjectInvoicesPopup] = useState<AdminProject | null>(null);

  // Invoice create/edit/print popup
  const [invoiceModal, setInvoiceModal] = useState<{
    invoice: AdminInvoice | null;
    project: AdminProject | null;
    mode: "edit" | "preview";
  } | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [projRows, invRows] = await Promise.all([
        adminFetch<AdminProject[]>("/projects"),
        adminFetch<AdminInvoice[]>("/invoices").catch(() => [] as AdminInvoice[]),
      ]);
      setProjects(projRows);
      setInvoices(invRows);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
    void loadAll();
  }, [loadAll]);

  const invoicesByProject = useMemo(() => {
    const map = new Map<number, AdminInvoice[]>();
    for (const inv of invoices) {
      if (inv.project_id) {
        const list = map.get(inv.project_id) ?? [];
        list.push(inv);
        map.set(inv.project_id, list);
      }
    }
    return map;
  }, [invoices]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const fin = computeProjectFinancials(p);
      if (filter === "live" && !p.published) return false;
      if (filter === "draft" && p.published) return false;
      if (filter === "due" && fin.balance <= 0) return false;
      if (filter === "paid" && !(fin.totalCost > 0 && fin.balance <= 0)) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.client} ${p.customer_name} ${p.category} ${p.domain_name} ${p.slug}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, search, filter]);

  const currencyTotals = useMemo(() => summarizeByCurrency(projects ?? []), [projects]);
  const liveCount = useMemo(() => (projects ?? []).filter((p) => p.published).length, [projects]);

  const openNew = () => {
    setForm(emptyProjectForm());
    setSlugTouched(false);
    setActiveTab("details");
    setModalError("");
    setEditing({ isNew: true });
  };

  const openEdit = (p: AdminProject, startTab: TabKey = "details") => {
    setForm(projectToForm(p));
    setSlugTouched(true);
    setActiveTab(startTab);
    setModalError("");
    setEditing({ isNew: false });
  };

  const patchForm = (changes: Partial<ProjectFormState>) => {
    setForm((prev) => ({ ...prev, ...changes }));
  };

  async function saveProject(andCreateInvoice = false) {
    if (!form.title.trim()) {
      setActiveTab("details");
      setModalError("Project title is required.");
      return;
    }
    setSaving(true);
    setModalError("");
    try {
      const payload = formToPayload(form);
      const saved = form.id
        ? await adminFetch<AdminProject>(`/projects/${form.id}`, { method: "PUT", body: payload })
        : await adminFetch<AdminProject>("/projects", { method: "POST", body: payload });
      setEditing(null);
      await loadAll();
      if (andCreateInvoice) {
        setInvoiceModal({ invoice: null, project: saved, mode: "edit" });
      }
    } catch (e) {
      setModalError(errMsg(e));
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void saveProject(false);
  }

  async function togglePublish(p: AdminProject) {
    try {
      const nextPub = !p.published;
      const body: Record<string, unknown> = { published: nextPub };
      // If publishing a project that has a company logo or client name, ensure show_in_clients stays convenient if logo exists.
      if (nextPub && p.company_logo && !p.show_in_clients) {
        body.show_in_clients = true;
      }
      await adminFetch(`/projects/${p.id}`, { method: "PUT", body });
      await loadAll();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function deleteProject(p: AdminProject) {
    if (!window.confirm(`Delete "${p.title}"? Existing invoices will be kept as standalone records.`)) return;
    try {
      await adminFetch(`/projects/${p.id}`, { method: "DELETE" });
      await loadAll();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  function openProjectInvoices(p: AdminProject) {
    const existing = invoicesByProject.get(p.id) ?? [];
    if (existing.length === 0) {
      setInvoiceModal({ invoice: null, project: p, mode: "edit" });
    } else {
      setProjectInvoicesPopup(p);
    }
  }

  const formFin = computeProjectFinancials({
    project_cost: Number(form.project_cost) || 0,
    domain_cost: Number(form.domain_cost) || 0,
    hosting_cost: Number(form.hosting_cost) || 0,
    other_cost: Number(form.other_cost) || 0,
    initial_payment: Number(form.initial_payment) || 0,
    payments: form.payments,
  });

  const tabs: { key: TabKey; label: string }[] = [
    { key: "details", label: "Project & Portfolio" },
    { key: "customer", label: "Customer, Logo & Review" },
    { key: "costs", label: "Costs & Payments" },
    { key: "publish", label: "Live Page Sync" },
  ];

  const primaryCurrency = currencyTotals[0]?.[0] ?? "LKR";
  const primaryMoney = currencyTotals[0]?.[1] ?? { total: 0, paid: 0, balance: 0 };

  return (
    <div className="space-y-6">
      {/* Top Financial & Sync KPI Bar */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 lg:grid-cols-4">
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Projects</dt>
          <dd className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tabular-nums">{projects ? projects.length : "–"}</span>
            {projects && <span className="text-xs font-medium text-emerald-700">{liveCount} live</span>}
          </dd>
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Project Value</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
            {formatMoney(primaryMoney.total, primaryCurrency, 0)}
          </dd>
          {currencyTotals.length > 1 && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              + {currencyTotals.slice(1).map(([c, v]) => formatMoney(v.total, c, 0)).join(" · ")}
            </p>
          )}
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Total Collected</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-emerald-700">
            {formatMoney(primaryMoney.paid, primaryCurrency, 0)}
          </dd>
          {currencyTotals.length > 1 && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              + {currencyTotals.slice(1).map(([c, v]) => formatMoney(v.paid, c, 0)).join(" · ")}
            </p>
          )}
        </div>
        <div className="bg-white px-4 py-3.5">
          <dt className="text-xs text-slate-500">Outstanding Balance</dt>
          <dd className={`mt-1 text-lg font-semibold tabular-nums ${primaryMoney.balance > 0 ? "text-amber-700" : "text-slate-900"}`}>
            {formatMoney(primaryMoney.balance, primaryCurrency, 0)}
          </dd>
          {currencyTotals.length > 1 && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              + {currencyTotals.slice(1).map(([c, v]) => formatMoney(v.balance, c, 0)).join(" · ")}
            </p>
          )}
        </div>
      </dl>

      {/* Toolbar: Search, Filters & New Project */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, clients, domains…"
              className="w-60 rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
            />
          </div>
          <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(
              [
                ["all", "All"],
                ["live", "Live on site"],
                ["draft", "Draft"],
                ["due", "Balance due"],
                ["paid", "Fully paid"],
              ] as [FilterKey, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded px-2.5 py-1 transition ${
                  filter === k ? "bg-[var(--accent)] font-semibold text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={openNew} className={btnPrimary}>
          <Plus size={16} /> New project
        </button>
      </div>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Projects Table */}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Project &amp; Company</th>
              <th className="px-4 py-3 font-medium">Customer &amp; Review</th>
              <th className="px-4 py-3 font-medium">Costs &amp; Balance</th>
              <th className="px-4 py-3 font-medium">Live Page Sync</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects === null && !error && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Loading projects…
                </td>
              </tr>
            )}
            {projects !== null && filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No matching projects found. Click &ldquo;New project&rdquo; to add one.
                </td>
              </tr>
            )}
            {filtered.map((p) => {
              const fin = computeProjectFinancials(p);
              const projInvoices = invoicesByProject.get(p.id) ?? [];
              const hasLogo = Boolean(p.company_logo);
              const hasReview = Boolean(p.review_text?.trim());
              const thumb = p.company_logo || (Array.isArray(p.images) ? p.images[0] : "");

              return (
                <tr key={p.id} className="align-top transition-colors hover:bg-slate-50/70">
                  {/* Project & Company */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {thumb ? (
                          <img src={thumb} alt="" className={`h-full w-full ${p.company_logo ? "object-contain p-1" : "object-cover"}`} />
                        ) : (
                          <span className="text-sm font-bold text-slate-400">{p.title.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900">{p.title}</span>
                          {p.project_status && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {p.project_status}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {p.client || "No company name"}
                          {p.category ? ` · ${p.category}` : ""}
                        </div>
                        {p.domain_name && (
                          <div className="mt-0.5 text-[11px] text-slate-400">Domain: {p.domain_name}</div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Customer & Review */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      {p.customer_image ? (
                        <img src={p.customer_image} alt="" className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover object-top" />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
                          {(p.customer_name || p.client || "?").charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 text-xs">
                        <div className="font-medium text-slate-800">{p.customer_name || "No customer contact"}</div>
                        {p.customer_role && <div className="text-slate-500">{p.customer_role}</div>}
                        <div className="mt-1 flex flex-wrap gap-1">
                          {hasLogo && (
                            <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                              <Building2 size={10} /> Logo
                            </span>
                          )}
                          {hasReview && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              <Star size={10} className="fill-amber-400 text-amber-500" /> {p.review_rating || 5}/5 Review
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Costs & Balance */}
                  <td className="px-4 py-3.5 text-xs">
                    {fin.totalCost > 0 || fin.totalPaid > 0 ? (
                      <div className="space-y-0.5 tabular-nums">
                        <div className="font-semibold text-slate-900">
                          Total: {formatMoney(fin.totalCost, p.currency, 0)}
                        </div>
                        <div className="text-slate-500">
                          Paid: <span className="font-medium text-emerald-700">{formatMoney(fin.totalPaid, p.currency, 0)}</span>
                          {fin.domainCost > 0 && (
                            <span className="ml-1.5 text-slate-400">(Domain: {formatMoney(fin.domainCost, p.currency, 0)})</span>
                          )}
                        </div>
                        <div>
                          {fin.balance > 0 ? (
                            <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              Balance: {formatMoney(fin.balance, p.currency, 0)}
                            </span>
                          ) : (
                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Fully Paid
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEdit(p, "costs")}
                        className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-2.5 py-1 text-xs text-slate-500 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <DollarSign size={12} /> Set project costs
                      </button>
                    )}
                  </td>

                  {/* Publish on Live Page */}
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col items-start gap-1.5">
                      <button
                        type="button"
                        onClick={() => void togglePublish(p)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                          p.published
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-300 bg-white text-slate-600 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        }`}
                      >
                        <Globe size={13} />
                        {p.published ? "Live on site" : "Publish live"}
                      </button>
                      {p.published ? (
                        <div className="flex flex-wrap gap-1 text-[10px] text-slate-500">
                          {p.show_in_portfolio !== 0 && <span className="rounded bg-slate-100 px-1.5 py-0.5">Portfolio</span>}
                          {Boolean(p.show_in_clients) && <span className="rounded bg-slate-100 px-1.5 py-0.5">Clients</span>}
                          {p.show_in_reviews !== 0 && hasReview && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5">Reviews</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Private (dashboard only)</span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title={projInvoices.length ? `View / create invoices (${projInvoices.length})` : "Create invoice"}
                        onClick={() => openProjectInvoices(p)}
                        className="relative inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Receipt size={14} />
                        <span>Invoice</span>
                        {projInvoices.length > 0 && (
                          <span className="rounded-full bg-[var(--accent)] px-1.5 text-[10px] font-bold text-white">
                            {projInvoices.length}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        title="Edit project"
                        onClick={() => openEdit(p, "details")}
                        className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-[var(--accent)]"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        title="Delete project"
                        onClick={() => void deleteProject(p)}
                        className="rounded p-2 text-slate-700 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ==================== PROJECT CREATE / EDIT MODAL ==================== */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 pt-6 sm:p-6">
          <form
            onSubmit={handleFormSubmit}
            className="my-auto flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editing.isNew ? "New Project" : `Edit: ${form.title || "Project"}`}
                </h3>
                <p className="text-xs text-slate-500">
                  Manage portfolio showcase, company logo, customer review, costs, and live sync in one place.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEditing(null)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-4">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    activeTab === t.key
                      ? "border-[var(--accent)] text-[var(--accent)]"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="max-h-[68vh] space-y-5 overflow-y-auto p-5">
              {/* TAB 1: Project & Portfolio */}
              {activeTab === "details" && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Project Title *</label>
                      <input
                        required
                        className={inputCls}
                        placeholder="e.g. Ceylon Spice Online Store"
                        value={form.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          patchForm({
                            title,
                            ...(slugTouched ? {} : { slug: slugifyTitle(title) }),
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Project Slug</label>
                      <input
                        className={inputCls}
                        placeholder="auto-generated-from-title"
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          patchForm({ slug: e.target.value });
                        }}
                      />
                      <p className="mt-1 text-[11px] text-slate-400">Used for portfolio anchor links. Auto-filled if empty.</p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Category</label>
                      <input
                        className={inputCls}
                        placeholder="e.g. Web App, E-Commerce, Real Estate"
                        value={form.category}
                        onChange={(e) => patchForm({ category: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Project Status</label>
                      <select
                        className={inputCls}
                        value={form.project_status}
                        onChange={(e) => patchForm({ project_status: e.target.value })}
                      >
                        {PROJECT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Display Order</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={form.sort_order}
                        onChange={(e) => patchForm({ sort_order: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Live Website URL</label>
                    <input
                      className={inputCls}
                      placeholder="https://client-website.com"
                      value={form.url}
                      onChange={(e) => patchForm({ url: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Case Study Description (for Portfolio)</label>
                    <textarea
                      className={inputCls}
                      rows={3}
                      placeholder="Briefly describe what we built, key features, and business impact…"
                      value={form.description}
                      onChange={(e) => patchForm({ description: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Tech Stack / Highlights (comma separated)</label>
                    <input
                      className={inputCls}
                      placeholder="React, Node.js, Payment Gateway, Admin Dashboard"
                      value={form.stackText}
                      onChange={(e) => patchForm({ stackText: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Project Metrics (optional)</label>
                    <div className="space-y-2">
                      {form.metrics.map((m, i) => (
                        <div key={i} className="flex gap-2">
                          <input
                            className={inputCls}
                            placeholder="Label (e.g. Location or Platform)"
                            value={m.label}
                            onChange={(e) =>
                              patchForm({
                                metrics: form.metrics.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Value (e.g. Colombo, SL or Web App)"
                            value={m.value}
                            onChange={(e) =>
                              patchForm({
                                metrics: form.metrics.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)),
                              })
                            }
                          />
                          <button
                            type="button"
                            onClick={() => patchForm({ metrics: form.metrics.filter((_, j) => j !== i) })}
                            className="px-2 text-slate-400 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => patchForm({ metrics: [...form.metrics, { label: "", value: "" }] })}
                        className="text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        + Add metric
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Project Screenshots (Portfolio slideshow)</label>
                    <ImagesField value={form.images} onChange={(imgs) => patchForm({ images: imgs })} />
                    <p className="mt-1 text-[11px] text-slate-400">Best size: 1280 × 800 pixels. Shown on the Case Studies / Portfolio page.</p>
                  </div>
                </div>
              )}

              {/* TAB 2: Customer, Logo & Review */}
              {activeTab === "customer" && (
                <div className="space-y-5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                      <Building2 size={14} className="text-[var(--accent)]" /> Company &amp; Logo (Live Client Showcase)
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Company / Client Name</label>
                        <input
                          className={inputCls}
                          placeholder="e.g. Horizon Logistics Pvt Ltd"
                          value={form.client}
                          onChange={(e) => patchForm({ client: e.target.value })}
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                          Shown under the logo in &ldquo;Companies We Have Built Websites For&rdquo; and on invoices.
                        </p>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Company Logo</label>
                        <ImageField
                          value={form.company_logo}
                          onChange={(url) =>
                            patchForm({
                              company_logo: url,
                              ...(url ? { show_in_clients: true } : {}),
                            })
                          }
                        />
                        <p className="mt-1 text-[11px] text-slate-400">Best size: 400 × 200 pixels (PNG with transparent background looks best).</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                      <Quote size={14} className="text-[var(--accent)]" /> Customer Profile &amp; Review (What Our Partners Say)
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Customer Name</label>
                        <input
                          className={inputCls}
                          placeholder="e.g. Nimal Perera"
                          value={form.customer_name}
                          onChange={(e) => patchForm({ customer_name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Role / Title</label>
                        <input
                          className={inputCls}
                          placeholder="e.g. Founder, Retail Business"
                          value={form.customer_role}
                          onChange={(e) => patchForm({ customer_role: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      <label className="mb-1 block text-xs font-medium text-slate-600">Customer Photo</label>
                      <ImageField value={form.customer_image} onChange={(url) => patchForm({ customer_image: url })} />
                      <p className="mt-1 text-[11px] text-slate-400">Best size: 400 × 400 pixels. Displayed beside their review on /studio.</p>
                    </div>

                    <div className="mt-3">
                      <label className="mb-1 block text-xs font-medium text-slate-600">Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => patchForm({ review_rating: star })}
                            className="rounded p-1 hover:bg-slate-200/70"
                            aria-label={`${star} stars`}
                          >
                            <Star
                              size={20}
                              className={star <= form.review_rating ? "fill-[#ffc21f] text-[#ffc21f]" : "text-slate-300"}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs text-slate-500">{form.review_rating} out of 5</span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <label className="mb-1 block text-xs font-medium text-slate-600">Customer Review / Testimonial</label>
                      <textarea
                        className={inputCls}
                        rows={3}
                        placeholder="Paste the customer's review about working with Techtitude Labs…"
                        value={form.review_text}
                        onChange={(e) => patchForm({ review_text: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">Customer Contact &amp; Billing Details</h4>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        Private · Dashboard &amp; Invoices only
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                        <input
                          type="email"
                          className={inputCls}
                          placeholder="client@company.com"
                          value={form.customer_email}
                          onChange={(e) => patchForm({ customer_email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Phone / WhatsApp</label>
                        <input
                          className={inputCls}
                          placeholder="+94 77 123 4567"
                          value={form.customer_phone}
                          onChange={(e) => patchForm({ customer_phone: e.target.value })}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-slate-600">Billing Address</label>
                        <textarea
                          className={inputCls}
                          rows={2}
                          placeholder="No. 42, Main Street, Colombo"
                          value={form.customer_address}
                          onChange={(e) => patchForm({ customer_address: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Costs & Payments */}
              {activeTab === "costs" && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Currency</label>
                      <select
                        className={inputCls}
                        value={form.currency}
                        onChange={(e) => patchForm({ currency: e.target.value })}
                      >
                        {CURRENCIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Full Project Cost ({form.currency})</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${inputCls} font-semibold tabular-nums`}
                        placeholder="20000"
                        value={form.project_cost}
                        onChange={(e) => patchForm({ project_cost: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Initial Payment ({form.currency})</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${inputCls} font-semibold text-emerald-700 tabular-nums`}
                        placeholder="5000"
                        value={form.initial_payment}
                        onChange={(e) => patchForm({ initial_payment: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Domain, Hosting &amp; Extra Costs
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Domain Name (optional)</label>
                        <input
                          className={inputCls}
                          placeholder="e.g. clientbusiness.com"
                          value={form.domain_name}
                          onChange={(e) => patchForm({ domain_name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Domain Cost ({form.currency})</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={`${inputCls} tabular-nums`}
                          placeholder="0"
                          value={form.domain_cost}
                          onChange={(e) => patchForm({ domain_cost: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Hosting Cost ({form.currency})</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={`${inputCls} tabular-nums`}
                          placeholder="0"
                          value={form.hosting_cost}
                          onChange={(e) => patchForm({ hosting_cost: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Other / Extra Costs ({form.currency})</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={`${inputCls} tabular-nums`}
                          placeholder="0"
                          value={form.other_cost}
                          onChange={(e) => patchForm({ other_cost: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional / Installment Payments */}
                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">Additional Payments</h4>
                        <p className="text-[11px] text-slate-400">Record subsequent milestone or final balance payments.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          patchForm({
                            payments: [
                              ...form.payments,
                              { id: `pay-${Date.now()}`, date: todayLocal(), amount: 0, method: "Bank Transfer", note: "" },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        <Plus size={14} /> Add payment
                      </button>
                    </div>

                    {form.payments.length === 0 ? (
                      <p className="text-xs text-slate-400">No additional installments logged beyond the initial payment.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {form.payments.map((pay, idx) => (
                          <div key={pay.id || idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[130px_115px_135px_1fr_30px]">
                            <input
                              type="date"
                              className={inputCls}
                              value={pay.date}
                              onChange={(e) =>
                                patchForm({
                                  payments: form.payments.map((x, j) => (j === idx ? { ...x, date: e.target.value } : x)),
                                })
                              }
                            />
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="Amount"
                              className={`${inputCls} text-right tabular-nums`}
                              value={pay.amount}
                              onChange={(e) =>
                                patchForm({
                                  payments: form.payments.map((x, j) =>
                                    j === idx ? { ...x, amount: Number(e.target.value) } : x,
                                  ),
                                })
                              }
                            />
                            <select
                              className={inputCls}
                              value={pay.method}
                              onChange={(e) =>
                                patchForm({
                                  payments: form.payments.map((x, j) => (j === idx ? { ...x, method: e.target.value } : x)),
                                })
                              }
                            >
                              {PAYMENT_METHODS.map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                            <input
                              className={inputCls}
                              placeholder="Note (e.g. Final handover)"
                              value={pay.note}
                              onChange={(e) =>
                                patchForm({
                                  payments: form.payments.map((x, j) => (j === idx ? { ...x, note: e.target.value } : x)),
                                })
                              }
                            />
                            <button
                              type="button"
                              onClick={() => patchForm({ payments: form.payments.filter((_, j) => j !== idx) })}
                              className="justify-self-end rounded p-1.5 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Live Financial Summary */}
                  <div className="rounded-lg border border-slate-200 bg-slate-900 p-4 text-white">
                    <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/60">Total Cost</p>
                        <p className="mt-1 text-lg font-bold tabular-nums">{formatMoney(formFin.totalCost, form.currency)}</p>
                        <p className="text-[11px] text-white/50">
                          Project + Domain + Hosting/Other
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/60">Total Paid</p>
                        <p className="mt-1 text-lg font-bold text-emerald-300 tabular-nums">
                          {formatMoney(formFin.totalPaid, form.currency)}
                        </p>
                        <p className="text-[11px] text-white/50">
                          Initial + {form.payments.length} extra
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/60">Balance Due</p>
                        <p className={`mt-1 text-lg font-bold tabular-nums ${formFin.balance > 0 ? "text-amber-300" : "text-emerald-300"}`}>
                          {formatMoney(formFin.balance, form.currency)}
                        </p>
                        <p className="text-[11px] text-white/50">
                          {formFin.balance > 0 ? "Remaining receivable" : "Settled"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Internal Cost &amp; Domain Renewal Notes</label>
                    <textarea
                      className={inputCls}
                      rows={2}
                      placeholder="e.g. Domain registered on Namecheap, renews Nov 2027…"
                      value={form.cost_notes}
                      onChange={(e) => patchForm({ cost_notes: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: Live Page Publish & Sync */}
              {activeTab === "publish" && (
                <div className="space-y-4">
                  <div
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
                      form.published ? "border-emerald-300 bg-emerald-50/70" : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div>
                      <h4 className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <Globe size={18} className={form.published ? "text-emerald-600" : "text-slate-400"} />
                        Publish on Live Website
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Turn this ON to automatically sync this project to the selected live sections below. Private costs &amp; contact details are never exposed publicly.
                      </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-[var(--accent)]"
                        checked={form.published}
                        onChange={(e) => patchForm({ published: e.target.checked })}
                      />
                      <span className="text-sm font-semibold text-slate-900">
                        {form.published ? "Published Live" : "Draft / Hidden"}
                      </span>
                    </label>
                  </div>

                  <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">Auto-Sync Destinations</h5>

                    <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                        checked={form.show_in_portfolio}
                        onChange={(e) => patchForm({ show_in_portfolio: e.target.checked })}
                      />
                      <div className="min-w-0 flex-1 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">Past Works &amp; Portfolio (/portfolio)</span>
                          <a href="/portfolio" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline">
                            Open page <ExternalLink size={11} />
                          </a>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Shows project card, screenshots, description, tech stack, metrics, and case study popup.
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                        checked={form.show_in_clients}
                        onChange={(e) => patchForm({ show_in_clients: e.target.checked })}
                      />
                      <div className="min-w-0 flex-1 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">Companies We Have Built Websites For (/studio)</span>
                          <a href="/studio" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline">
                            Open page <ExternalLink size={11} />
                          </a>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {form.company_logo || form.client
                            ? `Ready: will show "${form.client || form.title}"${form.company_logo ? " with company logo." : " (no logo uploaded yet — initial will show)."}`
                            : "Add a Company Name and Logo in the Customer & Logo tab."}
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                        checked={form.show_in_reviews}
                        onChange={(e) => patchForm({ show_in_reviews: e.target.checked })}
                      />
                      <div className="min-w-0 flex-1 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">What Our Partners Say (/studio &amp; Portfolio)</span>
                          <a href="/studio" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline">
                            Open page <ExternalLink size={11} />
                          </a>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {form.review_text.trim()
                            ? `Ready: "${form.customer_name || form.client || form.title}" (${form.review_rating}★) will automatically appear in Partner Reviews.`
                            : "Add a Customer Review in the Customer & Logo tab to appear here."}
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Mini Live Preview */}
                  {(form.company_logo || form.client || form.review_text.trim()) && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(form.company_logo || form.client) && (
                        <div className="rounded-xl border border-purple-200 bg-[#ece2f9] p-3">
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-purple-800">Client Card Preview</p>
                          <div className="rounded-2xl bg-white p-2.5 shadow-sm">
                            <div className="flex h-16 items-center justify-center rounded-xl bg-slate-50 p-2">
                              {form.company_logo ? (
                                <img src={form.company_logo} alt="" className="max-h-full max-w-full object-contain" />
                              ) : (
                                <span className="text-2xl font-bold text-purple-700">{(form.client || form.title).charAt(0)}</span>
                              )}
                            </div>
                            <p className="mt-2 truncate px-1 text-xs font-semibold text-slate-900">{form.client || form.title}</p>
                          </div>
                        </div>
                      )}
                      {form.review_text.trim() && (
                        <div className="rounded-xl border border-purple-900/20 bg-[#3e0b68] p-3 text-white">
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-purple-200">Partner Review Preview</p>
                          <div className="rounded-2xl bg-white p-3 text-slate-900">
                            <div className="flex items-center gap-2.5">
                              {form.customer_image ? (
                                <img src={form.customer_image} alt="" className="h-10 w-10 rounded-xl object-cover object-top" />
                              ) : (
                                <span className="grid h-10 w-10 place-items-center rounded-xl bg-purple-100 text-sm font-bold text-purple-700">
                                  {(form.customer_name || form.client || "C").charAt(0)}
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold">{form.customer_name || form.client || form.title}</p>
                                <p className="truncate text-[11px] text-slate-500">{form.customer_role || form.client}</p>
                              </div>
                            </div>
                            <p className="mt-2 line-clamp-2 text-xs text-slate-600">&ldquo;{form.review_text}&rdquo;</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="min-w-0 flex-1 text-xs">
                {modalError ? (
                  <span className="font-medium text-red-600">{modalError}</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <CheckCircle2 size={14} className={form.published ? "text-emerald-600" : "text-slate-400"} />
                    {form.published ? "Will be published & synced live on save" : "Saved as draft (private)"}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setEditing(null)} className={btnGhost}>
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveProject(true)}
                  className={btnGhost}
                >
                  <FileText size={15} /> Save &amp; Create Invoice
                </button>
                <button type="submit" disabled={saving} className={btnPrimary}>
                  {saving ? "Saving…" : editing.isNew ? "Create Project" : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ==================== PROJECT INVOICES QUICK POPUP ==================== */}
      {projectInvoicesPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Invoices · {projectInvoicesPopup.title}</h3>
                <p className="text-xs text-slate-500">
                  Open any invoice to edit in the popup window or print directly.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setProjectInvoicesPopup(null)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto">
              {(invoicesByProject.get(projectInvoicesPopup.id) ?? []).map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{inv.invoice_number}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {inv.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      Date: {inv.issue_date} · Total: {formatMoney(inv.total_amount, inv.currency)} · Paid:{" "}
                      {formatMoney(inv.amount_paid, inv.currency)} · Balance:{" "}
                      <strong>{formatMoney(inv.balance_due, inv.currency)}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => printInvoiceDocument(inv)}
                      className={btnGhost}
                    >
                      <Printer size={14} /> Print
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProjectInvoicesPopup(null);
                        setInvoiceModal({ invoice: inv, project: projectInvoicesPopup, mode: "edit" });
                      }}
                      className={btnPrimary}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button type="button" onClick={() => setProjectInvoicesPopup(null)} className={btnGhost}>
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = projectInvoicesPopup;
                  setProjectInvoicesPopup(null);
                  setInvoiceModal({ invoice: null, project: p, mode: "edit" });
                }}
                className={btnPrimary}
              >
                <Plus size={15} /> Create New Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== EDITABLE & PRINTABLE INVOICE MODAL ==================== */}
      {invoiceModal && (
        <InvoiceModal
          invoice={invoiceModal.invoice}
          initialProject={invoiceModal.project}
          initialMode={invoiceModal.mode}
          projects={projects ?? []}
          onClose={() => setInvoiceModal(null)}
          onSaved={() => void loadAll()}
        />
      )}
    </div>
  );
}
