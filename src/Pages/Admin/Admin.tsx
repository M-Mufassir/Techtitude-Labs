import { Fragment, useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { ExternalLink, LogOut, Menu, Search, X } from "lucide-react";
import Logo from "../../components/Logo";
import { Button } from "../../components/ui";
import { AdminIcon } from "./AdminIcons";
import { adminFetch, errMsg, type AdminUser } from "./adminApi";
import BlockEditor from "./BlockEditor";
import { blockSpecs } from "./blocks";
import CommandPalette from "./CommandPalette";
import Inbox from "./Inbox";
import InvoiceManager from "./InvoiceManager";
import MediaLibrary from "./MediaLibrary";
import Overview, { type InboxRow } from "./Overview";
import ProjectManager from "./ProjectManager";
import ResourceManager from "./ResourceManager";
import Storage from "./Storage";
import { adminResources } from "./resources";
import { modes, sectionById, sections, type Mode, type Place } from "./sections";
import { btnGhost } from "./styles";

/* ------------------------------------------------------------------ login */

function Login({ onLogin }: { onLogin: (u: AdminUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onLogin(await adminFetch<AdminUser>("/login", { method: "POST", body: { email, password } }));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  // The autofill classes stop the browser from painting saved logins light blue.
  const field =
    "field !border-transparent focus:!border-azure focus:!ring-azure/50 autofill:shadow-[inset_0_0_0_100px_#fff] autofill:[-webkit-text-fill-color:var(--color-night)]";

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center bg-[#000716] px-5 py-12 text-white">
      <Logo variant="footer" className="mb-8" />

      <form onSubmit={submit} className="card w-full max-w-md !bg-royal p-6 !text-white sm:p-9">
        <h1 className="mb-6 text-center text-2xl font-bold">Admin sign in</h1>

        <label htmlFor="admin-email" className="label !text-white">Email</label>
        <input id="admin-email" className={`${field} mb-4`} type="email" autoComplete="username" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="admin-password" className="label !text-white">Password</label>
        <input id="admin-password" className={`${field} mb-6`} type="password" autoComplete="current-password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p role="alert" className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <Button type="submit" disabled={busy} className="w-full !bg-night hover:!bg-deep">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------- dashboard */

// "#academy/workshops" -> { mode: "academy", id: "workshops" }, so a refresh keeps your place.
function readHash(): { mode: Mode; id: string | null } {
  const [m, id] = location.hash.replace(/^#/, "").split("/");
  const mode = modes.some((x) => x.id === m) ? (m as Mode) : "academy";
  return { mode, id: id && sectionById(id)?.mode === mode ? id : null };
}

function Dashboard({ user, onLogout }: { user: AdminUser; onLogout: () => void }) {
  const [{ mode, id }, setNav] = useState(readHash);
  const [inbox, setInbox] = useState<InboxRow[]>([]);
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);

  const go = useCallback((nextMode: Mode, nextId: string | null) => {
    setNav({ mode: nextMode, id: nextId });
    setMenu(false);
    history.replaceState(null, "", `#${nextMode}${nextId ? `/${nextId}` : ""}`);
    window.scrollTo(0, 0);
  }, []);

  // Ctrl/⌘ + K opens the section search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Inquiries power the nav badges and the overview; refreshed whenever you move around.
  useEffect(() => {
    let alive = true;
    adminFetch<InboxRow[]>("/submissions")
      .then((rows) => alive && setInbox(rows))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mode, id]);

  const modeSections = sections.filter((s) => s.mode === mode);
  const section = id ? sectionById(id) : undefined;
  const unread = (t: string) => inbox.filter((r) => r.form_type === t && r.status === "New").length;
  const badges: Record<string, number> = { "academy-inbox": unread("academy"), "studio-inbox": unread("studio") };

  function renderSection() {
    if (!section) return <Overview mode={mode} sections={modeSections} badges={badges} inbox={inbox} onOpen={(sid) => go(mode, sid)} />;
    if (section.kind === "inbox") return <Inbox key={section.id} formType={section.target as "academy" | "studio"} />;
    if (section.kind === "projects") return <ProjectManager key={section.id} />;
    if (section.kind === "invoices") return <InvoiceManager key={section.id} />;
    if (section.kind === "media") return <MediaLibrary videoOk />;
    if (section.kind === "storage") return <Storage />;
    if (section.kind === "table") {
      const config = adminResources.find((r) => r.key === section.target);
      return config ? <ResourceManager key={section.id} config={config} scope={section.scope} /> : null;
    }
    const spec = blockSpecs[section.target!];
    return spec ? <BlockEditor key={section.id} spec={spec} /> : null;
  }

  const navGroup = "px-3 pb-1 pt-5 text-xs text-white/45";

  return (
    <div className="admin-root min-h-screen bg-[#f7f8fa] text-night" style={{ "--accent": "var(--color-royal)" } as CSSProperties}>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#000716] px-4 py-2 text-white md:hidden">
        <Logo variant="footer" className="!h-9" />
        <div className="flex items-center gap-1">
          <button onClick={() => setPalette(true)} aria-label="Search sections" className="rounded-md p-2 text-white/80 hover:bg-white/10"><Search size={21} /></button>
          <button onClick={() => setMenu((m) => !m)} aria-label="Menu" className="rounded-md p-2 text-white/80 hover:bg-white/10">{menu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <div className="md:flex">
        <aside className={`${menu ? "flex" : "hidden"} z-30 flex-col bg-[#000716] p-3 text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0`}>
          <Logo variant="footer" className="mb-5 mt-2 hidden !h-16 self-center md:block" />

          {/* Academy / Development / Site switcher */}
          <div className="mb-3 grid grid-cols-[1fr_1.45fr_0.8fr] rounded-md bg-white/10 p-0.5">
            {modes.map((m) => {
              const active = m.id === mode;
              const dot = m.id !== "site" && unread(m.id) > 0 && !active;
              return (
                <button key={m.id} onClick={() => go(m.id, null)} className={`relative rounded py-1.5 text-xs font-medium transition-colors ${active ? "bg-white text-night" : "text-white/70 hover:text-white"}`}>
                  {m.label}
                  {dot && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500" />}
                </button>
              );
            })}
          </div>

          <button onClick={() => setPalette(true)} className="mb-3 flex items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/60 transition-colors hover:text-white">
            <Search size={17} className="text-white" /> <span className="flex-1 text-left">Search</span>
            <kbd className="font-body text-xs text-white/40">Ctrl K</kbd>
          </button>

          <nav className="flex-1 space-y-px overflow-y-auto [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]">
            <NavItem active={!section} onClick={() => go(mode, null)} icon={<AdminIcon name="LayoutDashboard" size={19} />} label="Overview" />
            <div className={navGroup}>Content</div>
            {modeSections.map((s, i) => (
              <Fragment key={s.id}>
                {s.photos && !modeSections[i - 1]?.photos && <div className={navGroup}>Photos</div>}
                <NavItem active={section?.id === s.id} onClick={() => go(mode, s.id)} icon={<AdminIcon name={s.icon} size={19} />} label={s.label} badge={badges[s.id]} />
              </Fragment>
            ))}
          </nav>

          <div className="mt-3 flex items-center gap-1 border-t border-white/15 pt-3">
            <div className="min-w-0 flex-1 px-2">
              <div className="truncate text-sm font-medium">{user.name}</div>
              <div className="truncate text-xs text-white/50">{user.email}</div>
            </div>
            <a href="/" target="_blank" rel="noreferrer" title="View website" className="rounded-md p-1.5 text-white hover:bg-white/15"><ExternalLink size={18} /></a>
            <button onClick={onLogout} title="Sign out" className="rounded-md p-1.5 text-white hover:bg-white/15"><LogOut size={18} /></button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-8">
          <div className="mx-auto max-w-5xl">
            {section && (
              <header className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-5">
                <div className="min-w-0 max-w-2xl">
                  <h1 className="text-2xl font-semibold">{section.label}</h1>
                  <p className="mt-1 text-sm text-slate-500">{section.description}</p>
                </div>
                {section.page && (
                  <a href={section.page.path} target="_blank" rel="noreferrer" className={btnGhost}>
                    View on website <ExternalLink size={14} />
                  </a>
                )}
                {section.where && <Places places={section.where} />}
              </header>
            )}
            <div key={`${mode}/${id}`}>{renderSection()}</div>
          </div>
        </main>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} onGo={(m, sid) => go(m, sid)} />
    </div>
  );
}

/** "Changes show on" list under a screen's title. */
function Places({ places }: { places: Place[] }) {
  if (!places.length) return <p className="w-full text-sm text-slate-500">Only seen here in the dashboard. Nothing changes on the website.</p>;
  return (
    <div className="w-full text-sm">
      <p className="font-medium">Changes show on:</p>
      <ul className="mt-1 space-y-0.5 text-slate-600">
        {places.map((p) => (
          <li key={p.trail}>
            {p.path ? (
              <a href={p.path} target="_blank" rel="noreferrer" className="hover:text-royal">
                {p.trail} <span className="text-slate-400">({p.path})</span>
              </a>
            ) : (
              p.trail
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavItem({ active, onClick, icon, label, badge }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${active ? "bg-white/15 font-medium text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
      <span className="shrink-0 text-white">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {!!badge && badge > 0 && <span className="rounded-full bg-white px-1.5 text-xs font-semibold text-night">{badge}</span>}
    </button>
  );
}

/* -------------------------------------------------------------- root */

export default function Admin() {
  // undefined = still checking the session, null = signed out
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);

  useEffect(() => {
    adminFetch<AdminUser>("/me").then(setUser).catch(() => setUser(null));
  }, []);

  async function logout() {
    await adminFetch("/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  if (user === undefined) {
    return <div className="admin-root flex min-h-screen items-center justify-center bg-[#000716] text-sm text-white/60">Loading…</div>;
  }
  return (
    <div className="admin-root">
      {user === null ? <Login onLogin={setUser} /> : <Dashboard user={user} onLogout={logout} />}
    </div>
  );
}
