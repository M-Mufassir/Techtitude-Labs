import { useSide } from "../lib/side";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";
import logoMark from "../assets/Icon/Header-dark.webp";
import { Asterisk, Burst, CodeSketch, Swirl } from "./Doodles";
import Crew from "./Crew";
import Reveal from "./Reveal";
import { StudioIcon } from "./studio";

export function Section({ tone = "light", id, className, children }: { tone?: "light" | "tint" | "dark"; id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("relative scroll-mt-20 py-14 md:py-20", className)}>
      <div className="wrap relative">
        {tone === "dark" ? <div className="rounded-[2rem] bg-royal px-5 py-12 text-white sm:px-10 md:py-16">{children}</div> : children}
      </div>
    </section>
  );
}

/** Title on the left, supporting text on the right. */
export function Heading({ title, lead, action, className }: { title: ReactNode; lead?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <Reveal className={cn("mb-10 grid gap-5 md:mb-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16", className)}>
      <h2 className="max-w-xl font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">{title}</h2>
      {(lead || action) && (
        <div className={cn("flex flex-col items-start gap-5", !lead && "lg:items-end")}>
          {lead && <p className="max-w-xl text-lg leading-relaxed opacity-75">{lead}</p>}
          {action}
        </div>
      )}
    </Reveal>
  );
}

const variants = {
  primary: "bg-brand text-white hover:bg-royal",
  white: "bg-white text-night hover:bg-ice",
  ghost: "border border-white/40 text-white hover:border-white hover:bg-white/10",
  outline: "border border-night/70 text-night hover:bg-night hover:text-white",
};

interface ButtonProps {
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: keyof typeof variants;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

export function Button({ to, href, variant = "primary", arrow, className, children, type = "button", ...rest }: ButtonProps) {
  const cls = cn(
    "btn group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition duration-300 disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className,
  );
  const body = (
    <>
      {children}
      {arrow && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
    </>
  );
  if (to) return <Link to={to} className={cls}>{body}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>;
  return <button type={type} className={cls} {...rest}>{body}</button>;
}

export function TextLink({ to, children, dark }: { to: string; children: ReactNode; dark?: boolean }) {
  return (
    <Link to={to} className={cn("group inline-flex items-center gap-2 py-1.5 text-base font-semibold", dark ? "text-white" : "text-brand")}>
      {children}
      <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function Chip({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-sm font-medium", dark ? "bg-white/10 text-white" : "bg-white text-soft ring-1 ring-line")}>
      {children}
    </span>
  );
}

/** Round arrow button seated in a cut-out corner. The parent tile must be `relative`. */
export function Notch({ to, href, label }: { to?: string; href?: string; label: string }) {
  const cls = "grid h-16 w-16 place-items-center rounded-full bg-tile text-brand transition-colors hover:bg-brand hover:text-white";
  return (
    <span className="notch">
      {to ? (
        <Link to={to} aria-label={label} className={cls}><ArrowUpRight size={24} /></Link>
      ) : (
        <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className={cls}><ArrowUpRight size={24} /></a>
      )}
    </span>
  );
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

/** Opening block of every inner page. */
export function PageHero({ eyebrow, title, lead, actions, children }: PageHeroProps) {
  const studio = useSide().side === "studio";
  return (
    <section className="relative pb-6 pt-32 md:pt-40">
      <div className="wrap">
        <p className={cn("rise mb-6 inline-flex rounded-full px-4 py-1.5 text-sm font-medium", studio ? "bg-ice text-brand" : "bg-tile text-soft")}>{eyebrow}</p>
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          <h1 className="rise relative font-display text-[2.75rem] font-bold leading-[1.04] tracking-tight [animation-delay:0.08s] sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <div className="rise relative [animation-delay:0.16s]">
            {studio
              ? <StudioIcon name="swirl" className="absolute -top-20 right-4 hidden h-20 w-20 lg:block" />
              : <Swirl className="absolute -top-20 right-4 hidden h-16 w-20 text-royal lg:block" />}
            <p className="max-w-xl text-lg leading-relaxed text-soft">{lead}</p>
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Highlights the last word of a headline that comes from the dashboard. */
export function HighlightLast({ text }: { text: string }) {
  const words = text.trim().split(" ");
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="hl">{last}</span>
    </>
  );
}

export function CtaBand({
  title = "Let's build something together.",
  lead = "Whether you're looking to master engineering or hire a team to build your next product, we're ready.",
  showTeam = true,
  children,
}: {
  title?: ReactNode;
  lead?: ReactNode;
  showTeam?: boolean;
  children?: ReactNode;
}) {
  const { contact } = useSide();
  return (
    <section className="py-14 md:py-20">
      <div className="wrap">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-royal text-white md:grid md:grid-cols-[0.8fr_1.2fr]">
          <div className="relative hidden min-h-80 md:block">
            <div aria-hidden="true" className="absolute inset-0 bg-ice [clip-path:polygon(0_0,82%_0,100%_100%,0_100%)]" />
            {showTeam ? (
              <div className="absolute bottom-0 left-[3%] aspect-square w-[88%] max-w-sm">
                <Crew />
              </div>
            ) : (
              <img src={logoMark} alt="" loading="lazy" className="absolute left-[40%] top-1/2 w-2/5 max-w-44 -translate-x-1/2 -translate-y-1/2" />
            )}
          </div>
          <div className="relative px-6 py-14 sm:px-12 md:py-20">
            <Burst className="absolute right-6 top-6 h-14 w-14 text-azure" />
            <h2 className="max-w-lg font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">{title}</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/80">{lead}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              {children ?? <Button to={contact} variant="white" arrow>Contact Us</Button>}
            </div>
            <Asterisk className="absolute bottom-6 right-6 hidden h-16 w-16 text-azure lg:block" />
            <CodeSketch className="absolute -bottom-3 right-28 hidden h-20 w-32 text-white/20 xl:block" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
