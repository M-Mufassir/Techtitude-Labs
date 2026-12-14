import { useSide, type Side } from "../lib/side";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import Logo from "./Logo";
import capIcon from "../assets/Icon/contact/classes.png";
import codeIcon from "../assets/Icon/contact/code.png";
import { Button } from "./ui";
import { cn } from "../lib/utils";

interface Item {
  label: string;
  to: string;
  children?: { label: string; to: string }[];
}

const items: Item[] = [
  { label: "Home", to: "/" },
  {
    label: "Services",
    to: "/services",
    children: [
      { label: "All services", to: "/services" },
      { label: "Development Studio", to: "/studio" },
      { label: "Our process", to: "/process" },
    ],
  },
  { label: "Projects", to: "/portfolio" },
  { label: "Team", to: "/#team" },
  {
    label: "Academy",
    to: "/academy",
    children: [
      { label: "Academy home", to: "/academy" },
      { label: "Courses", to: "/courses" },
      { label: "Class gallery", to: "/builds" },
    ],
  },
  { label: "Events", to: "/workshops" },
  { label: "Contact", to: "/contact" },
];

/* The button across to the other side wears that side's colour, the same as its card on the welcome page. */
const crossStyle = "items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:brightness-110";
const toAcademy = { label: "Academy", to: "/academy", icon: capIcon, color: "from-[#1b55d4] to-[#0a86e0]" };
const toDevelopment = { label: "Development", to: "/studio", icon: codeIcon, color: "from-[#7b2fc0] to-[#4f2f9e]" };

/* Academy and Development each have their own menu, with one button across to the other. */
const sideMenus: Record<Exclude<Side, "main">, { home: string; name: string; cta: string; other: typeof toAcademy; items: Item[] }> = {
  academy: {
    home: "/academy",
    name: "Academy",
    cta: "Enroll Now",
    other: toDevelopment,
    items: [
      { label: "Courses", to: "/courses" },
      { label: "Workshops", to: "/workshops" },
      { label: "Class Gallery", to: "/builds" },
      { label: "About Us", to: "/academy/about" },
      { label: "Contact", to: "/academy/contact" },
    ],
  },
  studio: {
    home: "/studio",
    name: "Development",
    cta: "Build Your App",
    other: toAcademy,
    items: [
      { label: "Services", to: "/services" },
      { label: "Our Stack", to: "/stack" },
      { label: "Case Studies", to: "/portfolio" },
      { label: "About Us", to: "/studio/about" },
      { label: "Contact", to: "/studio/contact" },
    ],
  },
};

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { side, contact } = useSide();
  const own = side === "main" ? null : sideMenus[side];
  const menu = own?.items ?? items;
  const cta = own?.cta ?? "Contact Us";
  const [lastPath, setLastPath] = useState(pathname + hash);

  // Close the mobile menu when the route changes.
  if (lastPath !== pathname + hash) {
    setLastPath(pathname + hash);
    setOpen(false);
  }

  useEffect(() => {
    // Drop focus so a desktop dropdown doesn't stay open after picking a link.
    (document.activeElement as HTMLElement | null)?.blur();
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (item: Item) => {
    if (item.to.includes("#")) return pathname + hash === item.to;
    if (item.to === "/") return pathname === "/" && !hash;
    return item.children ? item.children.some((c) => c.to === pathname) : pathname === item.to;
  };

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b border-line text-night transition-colors duration-300", scrolled || open ? "bg-paper/95 backdrop-blur" : "bg-paper/80")}>
      <nav className="wrap flex h-20 items-center justify-between gap-4" aria-label="Main">
        <Link to={own?.home ?? "/"} className="flex shrink-0 items-center gap-3" aria-label={own ? `${own.name} home` : "Home"}>
          <Logo variant="dark" className="!h-10 xl:!h-11" />
          {own && <span className="hidden border-l-2 border-night/30 py-1 pl-3.5 text-xl font-bold leading-7 text-brand sm:block lg:hidden xl:block">{own.name}</span>}
        </Link>

        <ul className="hidden items-center lg:flex">
          {menu.map((item) => (
            <li key={item.label} className={cn("group relative", !own && item.label === "Contact" && "hidden xl:block")}>
              <Link
                to={item.to}
                aria-current={isActive(item) ? "page" : undefined}
                className={cn("flex items-center gap-1 rounded-lg px-2.5 py-2 text-[15px] font-medium transition-colors hover:text-night xl:px-3.5", isActive(item) ? "text-night" : "text-soft")}
              >
                {item.label}
                {item.children && <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />}
              </Link>
              {isActive(item) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-azure" />}
              {item.children && (
                <ul className="invisible absolute left-0 top-full w-56 translate-y-1 rounded-xl border border-line bg-white p-2 opacity-0 shadow-2xl transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {item.children.map((c) => (
                    <li key={c.to}>
                      <Link to={c.to} className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-night hover:bg-paper hover:text-brand">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          {own && (
            <Link to={own.other.to} className={cn("flex min-h-11 px-4 text-[15px]", crossStyle, own.other.color)}>
              <img src={own.other.icon} alt="" className="h-5 w-5 brightness-0 invert" />
              {own.other.label}
              <ArrowUpRight size={15} />
            </Link>
          )}
          <Button to={contact} variant={own ? "primary" : "outline"} className="min-h-11 px-5 py-2 text-[15px]">{cta}</Button>
        </div>

        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} className="grid h-11 w-11 place-items-center rounded-lg border border-line lg:hidden">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-paper lg:hidden">
          <ul className="wrap py-4">
            {menu.map((item) => (
              <li key={item.label} className="border-b border-line py-1">
                <Link to={item.to} onClick={() => setOpen(false)} className={cn("block py-3 text-xl font-semibold", isActive(item) ? "text-brand" : "text-night")}>
                  {item.label}
                </Link>
                {item.children && (
                  <ul className="flex flex-wrap gap-2 pb-3">
                    {item.children.slice(1).map((c) => (
                      <li key={c.to}>
                        <Link to={c.to} onClick={() => setOpen(false)} className="block rounded-lg border border-line px-3 py-2 text-sm text-soft">{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="wrap pb-10">
            <Button to={contact} className="w-full">{cta}</Button>
            {own && (
              <Link to={own.other.to} className={cn("mt-3 flex min-h-12 w-full", crossStyle, own.other.color)}>
                <img src={own.other.icon} alt="" className="h-5 w-5 brightness-0 invert" />
                Go to {own.other.label}
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
