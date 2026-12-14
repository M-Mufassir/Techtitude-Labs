import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { AcademyStage, DevStage } from "./gatewayStages";
import { splitGatewayContent } from "../data/content";
import { useProjects, useWorkshops } from "../lib/api";

type Zone = "academy" | "dev";

const ZONES = {
  academy: { path: "/academy", color: "#0291FA", light: "#5CC8FF", dark: "#04243a", rgb: [2, 145, 250], btnHover: "group-hover/btn:text-[#0291FA]" },
  dev: { path: "/studio", color: "#253995", light: "#b37be8", dark: "#1d0a33", rgb: [37, 57, 149], btnHover: "group-hover/btn:text-[#253995]" },
} as const;

// One easing curve for everything that reveals or settles; slow springs for the side expansion.
const EASE = [0.16, 1, 0.3, 1] as const;
const flexTransition = { type: "spring" as const, stiffness: 45, damping: 22, mass: 1.2 };

// The first visit is covered by the app's preloader (~1.6s), so the entrance waits for it.
let firstVisit = false;

const seamLeft = (hovered: Zone | null) => (hovered === "academy" ? "70%" : hovered === "dev" ? "30%" : "50%");

// Spotlight colour: cyan on the left, violet on the right, blending around the seam.
function spotlightColor(x: number) {
  const w = window.innerWidth || 1;
  let t = (x / w - 0.4) / 0.2;
  t = Math.min(1, Math.max(0, t));
  t = t * t * (3 - 2 * t);
  const [a, b] = [ZONES.academy.rgb, ZONES.dev.rgb];
  const c = (i: number) => Math.round(a[i] + (b[i] - a[i]) * t);
  return `rgba(${c(0)}, ${c(1)}, ${c(2)}, 0.14)`;
}

/* ------------------------------------------------------------------ small pieces */

/** A line of text that rises out of a clip, instead of just fading. */
function Line({ delay, className = "", children }: { delay: number; className?: string; children: ReactNode }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span className="block" initial={{ y: "115%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

function LiveChip({ zone, children }: { zone: Zone; children: ReactNode }) {
  const z = ZONES[zone];
  return (
    <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wide backdrop-blur-sm" style={{ borderColor: `${z.color}40`, background: `${z.color}12`, color: z.light }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: z.light }} />
      {children}
    </span>
  );
}

/** "Next workshop in 12 days", from the workshops managed in the dashboard. */
function useWorkshopChip() {
  const workshops = useWorkshops();
  const [now] = useState(() => Date.now());
  return useMemo(() => {
    if (!workshops.length) return null; // still loading
    const times = workshops
      .filter((w) => w.status !== "Completed")
      .map((w) => (w.startsAt ? Date.parse(w.startsAt) : Date.parse(`${w.date} ${w.time.split("-")[0].trim()}`)))
      .filter((t) => !Number.isNaN(t) && t > now);
    if (!times.length) return "New workshops announced soon";
    const diff = Math.min(...times) - now;
    if (diff < 864e5) return "Next workshop within 24 hours";
    const days = Math.ceil(diff / 864e5);
    return `Next workshop in ${days} day${days === 1 ? "" : "s"}`;
  }, [workshops, now]);
}

function GatewayButton({ zone, active, label }: { zone: Zone; active: boolean; label: string }) {
  const z = ZONES[zone];
  return (
    <div className="group/btn relative inline-block pointer-events-auto">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        className="relative flex items-center gap-2 overflow-hidden rounded-full border px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-700"
        style={{
          borderColor: active ? `${z.color}` : "rgba(255,255,255,0.2)",
          background: active ? `linear-gradient(180deg, ${z.color}2e, ${z.color}0f)` : "rgba(255,255,255,0.05)",
          boxShadow: active ? "inset 0 1px 0 rgba(255,255,255,0.22)" : "inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      >
        <span className="absolute inset-0 translate-y-[101%] bg-white transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/btn:translate-y-0" />
        <span className={`relative z-10 flex items-center gap-2 transition-colors duration-300 ${z.btnHover}`}>
          {label} <span className="inline-block transition-transform duration-300 group-hover/btn:translate-x-1.5">→</span>
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ one side */

function Side({
  zone,
  hovered,
  setHovered,
  onEnter,
  base,
  chip,
  children,
}: {
  zone: Zone;
  hovered: Zone | null;
  setHovered: (z: Zone | null) => void;
  onEnter: (zone: Zone, x: number, y: number) => void;
  base: number;
  chip: ReactNode;
  children: ReactNode; // the stage (photo / screen)
}) {
  const z = ZONES[zone];
  const c = splitGatewayContent.desktop[zone];
  const active = hovered === zone;
  const other = hovered !== null && !active;
  const ref = useRef<HTMLDivElement>(null);

  // Touch screens have no hover: the first tap previews a side (it expands), the second enters it.
  const activate = (x: number, y: number) => {
    const touch = window.matchMedia("(hover: none)").matches;
    if (touch && hovered !== zone) setHovered(zone);
    else onEnter(zone, x, y);
  };

  // Hand the pointer position to the stage as CSS variables (no React re-render per mouse move).
  const track = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    el.style.setProperty("--mx", `${mx}px`);
    el.style.setProperty("--my", `${my}px`);
    el.style.setProperty("--px", ((mx / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--py", ((my / r.height) * 2 - 1).toFixed(3));
  };

  return (
    <motion.div
      ref={ref}
      role="link"
      tabIndex={0}
      aria-label={`${c.cta} — ${c.tagline}`}
      data-zone={zone}
      animate={{ flex: active ? 7 : other ? 3 : 5 }}
      transition={flexTransition}
      onMouseEnter={() => setHovered(zone)}
      onMouseLeave={() => setHovered(null)}
      onMouseMove={track}
      onFocus={() => setHovered(zone)}
      onBlur={() => setHovered(null)}
      onClick={(e) => activate(e.clientX, e.clientY)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        const r = ref.current!.getBoundingClientRect();
        activate(r.left + r.width / 2, r.top + r.height * 0.75);
      }}
      className="group relative flex h-full basis-1/2 cursor-pointer flex-col justify-end overflow-hidden p-12 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/50"
    >
      {children}

      <div className="pointer-events-none relative z-20">
        <Line delay={base + 1.25}>
          <motion.span
            animate={{ color: active ? "#FFFFFF" : z.light, opacity: active ? 1 : 0.85 }}
            transition={{ duration: 0.6 }}
            className="mb-2 block font-mono text-xs uppercase tracking-[0.3em]"
          >
            {c.subtitle}
          </motion.span>
        </Line>
        <motion.h2 animate={{ scale: active ? 1.04 : 1 }} style={{ transformOrigin: "left bottom" }} transition={{ duration: 0.8, ease: EASE }}>
          <Line delay={base + 1.35} className="font-display text-3xl font-bold tracking-tight text-white md:text-5xl">
            {c.title}
          </Line>
        </motion.h2>
        <Line delay={base + 1.5} className="mb-5 mt-3 pb-1 text-sm text-white/60">
          {c.tagline}
        </Line>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: base + 1.7, ease: EASE }}>
          <div className="mb-7 min-h-[28px]">{chip}</div>
          <GatewayButton zone={zone} active={active} label={c.cta} />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ gateway */

export default function GatewayDesktop() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<Zone | null>(null);
  const [entering, setEntering] = useState<{ zone: Zone; x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const base = useState(() => (firstVisit ? 1.4 : 0.05))[0];
  useEffect(() => {
    const t = setTimeout(() => {
      firstVisit = false;
    }, 3000);
    return () => clearTimeout(t);
  }, []);

  // Pointer tracking: drives the spotlight and the gentle parallax of the centrepiece.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const [spotOn, setSpotOn] = useState(false);
  const sx = useSpring(pointerX, { stiffness: 140, damping: 22 });
  const sy = useSpring(pointerY, { stiffness: 140, damping: 22 });
  const spotColor = useTransform(sx, spotlightColor);
  const spotlight = useMotionTemplate`radial-gradient(540px circle at ${sx}px ${sy}px, ${spotColor}, transparent 70%)`;
  const parX = useSpring(useTransform(pointerX, [0, 1600], [-12, 12]), { stiffness: 60, damping: 20 });
  const parY = useSpring(useTransform(pointerY, [0, 900], [-6, 6]), { stiffness: 60, damping: 20 });

  // Stop every CSS animation while the tab is hidden.
  useEffect(() => {
    const sync = () => root.current?.classList.toggle("gw-paused", document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  const enter = (zone: Zone, x: number, y: number) => {
    if (entering) return;
    if (reduced) navigate(ZONES[zone].path);
    else setEntering({ zone, x, y });
  };

  // Headline: the last word of each half is the one that lights up for its side.
  const t = splitGatewayContent.desktop;
  const words = useMemo(() => {
    const w1 = t.titleLine1.trim().split(/\s+/);
    const w2 = t.titleLine2.trim().split(/\s+/);
    return [
      ...w1.map((w, i) => ({ w, kind: i === w1.length - 1 ? ("academy" as const) : ("plain" as const) })),
      { w: t.titleHighlight, kind: "meets" as const },
      ...w2.map((w, i) => ({ w, kind: i === w2.length - 1 ? ("dev" as const) : ("plain" as const) })),
    ];
  }, [t.titleLine1, t.titleLine2, t.titleHighlight]);

  const workshopChip = useWorkshopChip();
  const projects = useProjects();

  const tint = hovered ? ZONES[hovered] : null;

  return (
    <>
      <motion.div
        ref={root}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        onMouseMove={(e) => {
          pointerX.set(e.clientX);
          pointerY.set(e.clientY);
          if (!spotOn) setSpotOn(true);
        }}
        className="relative hidden h-[100dvh] w-screen flex-row overflow-hidden bg-[#000614] md:flex"
      >
        {/* Cursor spotlight */}
        <motion.div animate={{ opacity: spotOn ? 1 : 0 }} transition={{ duration: 0.8 }} style={{ background: spotlight }} className="pointer-events-none absolute inset-0 z-[5]" />

        {/* CENTREPIECE: stays on screen, eases smaller and tints with the hovered side */}
        <motion.div
          style={{ x: parX, y: parY }}
          className="pointer-events-none absolute left-1/2 top-[40%] z-50 flex w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 select-none flex-col items-center justify-center px-4 text-center"
        >
          <motion.div
            animate={{ scale: hovered ? 0.84 : 1, y: hovered ? "-5vh" : 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="relative flex w-full flex-col items-center justify-center"
          >
            {/* Giant watermark */}
            <div className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center opacity-[0.03]">
              <span className="font-display text-[12vw] font-bold uppercase leading-none tracking-tighter text-white">TECH</span>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              {/* Logo: a scan line reveals it, then it takes a soft tint from the hovered side */}
              <div className="relative mb-4">
                <motion.div
                  initial={{ clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  transition={{ duration: 1.1, delay: base + 0.3, ease: [0.65, 0, 0.35, 1] }}
                >
                  <motion.div
                    animate={{ filter: tint ? `drop-shadow(0 8px 28px ${tint.color}66)` : "drop-shadow(0 8px 28px rgba(255,255,255,0))" }}
                    transition={{ duration: 0.8 }}
                  >
                    <Logo className="!h-24 sm:!h-32 lg:!h-40" />
                  </motion.div>
                </motion.div>
                <motion.span
                  initial={{ top: "0%", opacity: 0 }}
                  animate={{ top: "100%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.1, delay: base + 0.3, ease: [0.65, 0, 0.35, 1] }}
                  className="absolute -left-6 -right-6 h-px bg-white/90"
                />
              </div>

              {/* Headline: word-by-word reveal; each side lights its own word */}
              <h1 className="mx-auto flex max-w-2xl flex-wrap justify-center gap-x-[0.28em] font-display text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
                {words.map((word, i) => {
                  const lit = word.kind === hovered;
                  const z = word.kind === "academy" || word.kind === "dev" ? ZONES[word.kind] : null;
                  return (
                    <span key={i} className="inline-block overflow-hidden pb-[0.12em]">
                      <motion.span
                        initial={{ y: "112%" }}
                        animate={{ y: 0, ...(z ? { color: lit ? z.light : "#FFFFFF" } : {}) }}
                        transition={{ y: { duration: 1.1, delay: base + 0.9 + i * 0.1, ease: EASE }, color: { duration: 0.6 } }}
                        className={`inline-block ${word.kind === "meets" ? "bg-gradient-to-r from-[#0291FA] to-[#253995] bg-clip-text font-medium text-transparent" : ""}`}
                      >
                        {word.w}
                      </motion.span>
                    </span>
                  );
                })}
              </h1>

              {/* System tags + guide line (fade away while a side is open) */}
              <motion.div animate={{ opacity: hovered ? 0 : 1 }} transition={{ duration: 0.5 }} className="flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.9, delay: base + 1.5 }}
                  className="mt-8 flex items-center gap-6 font-mono text-[10px] uppercase tracking-wider text-white/50"
                >
                  <div className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#0291FA]" /> ACADEMY.SYS</div>
                  <div className="h-1 w-1 rounded-full bg-white/20" />
                  <div className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#9d4edd]" /> DEV_STUDIO.EXE</div>
                </motion.div>
                <div className="mx-auto mt-8 h-20 w-px bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* THE SEAM: follows the split; a crisp edge light on the open side and one slow pulse of light running down it */}
        <motion.div
          initial={{ left: "50%" }}
          animate={{ left: seamLeft(hovered) }}
          transition={flexTransition}
          className="pointer-events-none absolute bottom-0 top-0 z-30 w-px -translate-x-1/2"
        >
          <motion.div
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.6, delay: base + 0.1, ease: EASE }}
            style={{ transformOrigin: "top" }}
            className="absolute inset-0 bg-gradient-to-b from-transparent via-white/25 to-transparent"
          />
          <motion.div animate={{ opacity: hovered === "academy" ? 1 : 0 }} transition={{ duration: 0.8 }} className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#5CC8FF] to-transparent" />
          <motion.div animate={{ opacity: hovered === "academy" ? 1 : 0 }} transition={{ duration: 0.8 }} className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0291FA]/12 to-transparent" />
          <motion.div animate={{ opacity: hovered === "dev" ? 1 : 0 }} transition={{ duration: 0.8 }} className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#b37be8] to-transparent" />
          <motion.div animate={{ opacity: hovered === "dev" ? 1 : 0 }} transition={{ duration: 0.8 }} className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#253995]/16 to-transparent" />
          <div className="gw-seam-pulse absolute left-1/2 top-0 h-32 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white to-transparent opacity-0" />
        </motion.div>

        {/* ACADEMY */}
        <Side zone="academy" hovered={hovered} setHovered={setHovered} onEnter={enter} base={base} chip={workshopChip ? <LiveChip zone="academy">{workshopChip}</LiveChip> : null}>
          <AcademyStage active={hovered === "academy"} />
        </Side>

        {/* DEVELOPMENT */}
        <Side zone="dev" hovered={hovered} setHovered={setHovered} onEnter={enter} base={base} chip={projects.length ? <LiveChip zone="dev">{projects.length} projects shipped</LiveChip> : null}>
          <DevStage active={hovered === "dev"} />
        </Side>
      </motion.div>

      {/* ENTER TRANSITION: the chosen side's colour floods out from the click, settles to the page colour, then we navigate */}
      {entering && (
        <motion.div
          initial={{ clipPath: `circle(0px at ${entering.x}px ${entering.y}px)` }}
          animate={{ clipPath: `circle(150vmax at ${entering.x}px ${entering.y}px)` }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => navigate(ZONES[entering.zone].path)}
          style={{ background: `radial-gradient(circle at ${entering.x}px ${entering.y}px, ${ZONES[entering.zone].light} 0%, ${ZONES[entering.zone].color} 30%, ${ZONES[entering.zone].dark} 100%)` }}
          className="fixed inset-0 z-[200] hidden md:block"
        >
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.35 }} className="absolute inset-0 bg-[#000614]" />
        </motion.div>
      )}
    </>
  );
}
