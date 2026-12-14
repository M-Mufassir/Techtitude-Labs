import { useEffect, useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import GatewayEntry from "./GatewayEntry";
import Logo from "./Logo";
import academyCard from "../assets/gateway/academy-card.webp";
import devCard from "../assets/gateway/dev-card.webp";
import { gatewayContent } from "../data/content";

// Opening experience: loading screen (index.html) -> logo and welcome -> the two cards -> a welcome to the chosen side.

type Zone = "academy" | "dev";

const EASE = [0.16, 1, 0.3, 1] as const;
const WELCOME_MS = 3000;

/* The card artwork carries the background, the icon and the person; only the words are added here.
   `aspect` is the shape of the card itself (the person's head rises above it). `panel` continues the
   card under the artwork on phones, where the words don't fit on top of it. */
const ZONES = {
  academy: {
    path: "/academy",
    ink: "text-[#1356c4]",
    aspect: "@md:aspect-[1094/433]",
    art: "aspect-[1094/433]",
    radius: "rounded-[2.7cqw]",
    panel: "linear-gradient(90deg, #1b55d4, #0a86e0)",
    text: "@md:left-[54%] @md:top-[32%] @md:w-[38%] @md:items-start",
  },
  dev: {
    path: "/studio",
    ink: "text-[#6a1fb1]",
    aspect: "@md:aspect-[1076/486]",
    art: "aspect-[1076/486]",
    radius: "rounded-[3.2cqw]",
    panel: "linear-gradient(90deg, #6a3cae, #4f2f9e)",
    text: "@md:left-[6.4%] @md:top-[32%] @md:w-[36%] @md:items-start",
  },
} as const;

/** The faint shapes and dot grids behind everything. */
function Backdrop() {
  const dots = { backgroundImage: "radial-gradient(#b9a7ee 22%, transparent 24%)", backgroundSize: "26px 26px" };
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: "radial-gradient(60% 70% at 100% 0%, rgb(40 130 235 / .22), transparent), radial-gradient(55% 65% at 0% 100%, rgb(20 170 250 / .2), transparent), radial-gradient(45% 55% at 0% 0%, rgb(139 60 240 / .12), transparent)" }} />
      <svg viewBox="0 0 2087 754" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 0h470C400 70 300 60 215 150 140 232 70 250 0 340Z" fill="#e4ddfb" opacity=".6" />
        <path d="M2087 0v420c-90-60-190-40-280-90 40-120 180-170 190-330Z" fill="#cfe4fd" opacity=".7" />
        <path d="M2087 0v150c-90 10-200 90-330 170 40-130 150-200 190-320Z" fill="#b9d8fb" opacity=".55" />
        <path d="M0 754V520c90 60 120 170 280 234Z" fill="#c6e6fd" opacity=".65" />
        <path d="M2087 754V610c-150 10-260 60-330 144Z" fill="#d6e2fc" opacity=".6" />
      </svg>
      <span className="absolute left-4 top-4 h-28 w-40 max-sm:hidden" style={dots} />
      <span className="absolute bottom-4 right-4 h-28 w-40" style={{ ...dots, backgroundImage: "radial-gradient(#8fbdf3 22%, transparent 24%)" }} />
    </div>
  );
}

const cards: Record<Zone, string> = { academy: academyCard, dev: devCard };

export default function Gateway() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const [loaded, setLoaded] = useState(() => {
    const splash = document.getElementById("splash");
    return !splash || splash.classList.contains("done");
  });
  const [opening, setOpening] = useState<{ zone: Zone; origin: { x: number; y: number } } | null>(null);
  const [welcomed, setWelcomed] = useState(false);
  const [hovered, setHovered] = useState<Zone | null>(null);
  const choosing = welcomed || !!reduced;

  // Animate in only once the loading screen has gone, so it isn't played behind it.
  useEffect(() => {
    if (loaded) return;
    const done = () => setLoaded(true);
    window.addEventListener("splash:done", done, { once: true });
    const fallback = setTimeout(done, 9000);
    return () => {
      window.removeEventListener("splash:done", done);
      clearTimeout(fallback);
    };
  }, [loaded]);

  useEffect(() => {
    if (!loaded || welcomed) return;
    const timer = setTimeout(() => setWelcomed(true), WELCOME_MS);
    return () => clearTimeout(timer);
  }, [loaded, welcomed]);

  const open = (zone: Zone, e: MouseEvent<HTMLElement>) => {
    if (opening) return;
    if (reduced) return void navigate(ZONES[zone].path);
    // A keyboard "click" has no pointer position, so open from the middle of the card instead.
    const r = e.currentTarget.getBoundingClientRect();
    setOpening({ zone, origin: e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  };

  // Cross-fade from the welcome into the homepage, where the browser supports it.
  const arrive = (zone: Zone) => {
    if (!document.startViewTransition) return void navigate(ZONES[zone].path);
    document.startViewTransition(() => {
      navigate(ZONES[zone].path);
      return new Promise((resolve) => setTimeout(resolve, 80));
    });
  };

  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  const [before, after] = gatewayContent.line.split(gatewayContent.highlight);

  return (
    <div onClick={() => !choosing && setWelcomed(true)} className={`relative flex min-h-[100dvh] w-full flex-col justify-center overflow-x-hidden bg-[#fbfaff] px-4 py-8 font-body text-[#0b1147] sm:px-[5%] ${choosing ? "max-sm:py-3" : ""}`}>
      <Backdrop />

      {/* WELCOME: centred first, then it moves up to make room for the two choices */}
      <motion.header layout="position" transition={{ duration: 0.9, ease: EASE }} className="relative flex flex-col items-center text-center">
        <motion.div {...reveal(0.1)}>
          <Logo variant="dark" className={choosing ? "!h-14 max-sm:!h-11 md:!h-20" : "!h-24 md:!h-36"} />
        </motion.div>
        <motion.h1 {...reveal(0.35)} className={`mt-4 font-display text-[clamp(2rem,3.8vw,4.5rem)] font-bold leading-[1.1] tracking-tight ${choosing ? "max-sm:mt-2 max-sm:text-[1.6rem]" : ""}`}>
          {gatewayContent.welcome} <span className="whitespace-nowrap bg-gradient-to-r from-[#1673e6] to-[#6a1fc4] bg-clip-text text-transparent">{gatewayContent.brand}</span>
        </motion.h1>
        <motion.p {...reveal(0.8)} className={`mt-1 text-[clamp(1.15rem,2.1vw,2.6rem)] font-bold leading-snug tracking-tight ${choosing ? "max-sm:text-base" : ""}`}>
          {before}<span className="text-[#7b2be0]">{gatewayContent.highlight}</span>{after}
        </motion.p>
        <motion.div {...reveal(1.25)}>
          <span aria-hidden className={`mx-auto mt-[clamp(.75rem,1.1vw,1.4rem)] block h-[3px] w-20 rounded-full bg-gradient-to-r from-[#1673e6] to-[#8b3cf0] ${choosing ? "max-sm:hidden" : ""}`} />
          <p className={`mt-[clamp(.75rem,1.1vw,1.4rem)] text-[clamp(1rem,1.5vw,1.8rem)] ${choosing ? "max-sm:mt-1 max-sm:text-sm" : ""}`}>{gatewayContent.prompt}</p>
        </motion.div>
      </motion.header>
      {!choosing && (
        <motion.button {...reveal(1.6)} type="button" onClick={() => setWelcomed(true)} className="absolute bottom-6 left-1/2 -ml-14 w-28 cursor-pointer rounded-xl border border-[#0b1147]/15 py-2 text-xs text-[#0b1147]/65 hover:border-[#0b1147]/40 hover:text-[#0b1147]">
          Skip intro
        </motion.button>
      )}

      {/* TWO CHOICES. Side by side, the column widths follow the artwork shapes so both cards are the same height. */}
      {choosing && (
      <div className="relative mx-auto mt-[max(5.5rem,5vw)] grid w-full max-w-[1880px] grid-cols-1 gap-x-[2%] gap-y-16 max-xl:max-w-[920px] max-sm:mt-11 max-sm:max-w-[min(100%,44svh)] max-sm:gap-y-10 xl:grid-cols-[2.527fr_2.214fr]">
        {(["academy", "dev"] as const).map((zone, i) => {
          const z = ZONES[zone];
          const c = gatewayContent[zone];
          return (
            <motion.div key={zone} {...reveal(0.25 + i * 0.12)} className={`@container ${hovered === zone ? "relative z-10" : ""}`}>
              <div
                onMouseEnter={() => setHovered(zone)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(zone)}
                onBlur={() => setHovered(null)}
                className={`transition duration-500 ${hovered === zone ? "scale-[1.05]" : hovered ? "scale-95 opacity-75 saturate-50" : ""}`}
              >
              <button
                type="button"
                onClick={(e) => open(zone, e)}
                className={`group relative flex w-full cursor-pointer flex-col text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-[#8b3cf0]/60 @md:block @md:[container-type:size] ${z.radius} ${z.aspect}`}
              >
                <span aria-hidden className={`relative z-10 block w-full @md:absolute @md:inset-0 ${z.art}`}>
                  <img src={cards[zone]} alt="" draggable={false} className="pointer-events-none absolute bottom-0 left-0 w-full select-none @md:drop-shadow-[0_16px_18px_rgb(40_40_140/.28)]" />
                </span>

                <span
                  className={`-mt-4 grid grid-cols-[1fr_auto] items-center gap-x-2 rounded-b-2xl px-4 pb-3 pt-6 @md:flex @md:flex-col @md:gap-x-0 shadow-[0_18px_30px_-16px_rgb(40_40_140/.55)] @md:absolute @md:bottom-0 @md:z-20 @md:m-0 @md:justify-center @md:rounded-none @md:!bg-none @md:p-0 @md:pb-[2cqh] @md:shadow-none ${z.text}`}
                  style={{ backgroundImage: z.panel }}
                >
                  <span className="col-start-1 block font-display text-[1.35rem] font-bold leading-tight tracking-tight @md:text-[11cqh] @md:leading-[1.1]">{c.title}</span>
                  <span className="col-start-1 block text-[0.8rem] font-medium leading-snug @md:text-[max(12px,5.8cqh)]">{c.tagline}</span>
                  <span aria-hidden className="my-3 block h-px w-3/4 shrink-0 bg-white/40 @max-md:hidden @md:my-[1.5cqh]" />
                  <span className="block text-sm leading-snug text-white/95 @max-md:hidden @md:text-[max(11px,4.8cqh)]">{c.description}</span>
                  <span className={`col-start-2 row-span-2 row-start-1 inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-sm font-bold @md:mt-[3cqh] @md:gap-[2.5cqh] @md:px-[7cqh] @md:py-[2.3cqh] @md:text-[max(11px,4.8cqh)] ${z.ink}`}>
                    <span className="@max-md:hidden">{c.cta}</span>
                    <span className="@md:hidden">Explore</span>
                    <ArrowRight className="h-4 w-4 @max-md:hidden transition-transform group-hover:translate-x-1 @md:h-[6cqh] @md:w-[6cqh]" strokeWidth={2.5} />
                  </span>
                </span>
              </button>
              </div>
            </motion.div>
          );
        })}
      </div>
      )}

      {/* SELECTION: welcome to the chosen side, then its homepage fades in */}
      {opening && <GatewayEntry zone={opening.zone} origin={opening.origin} copy={gatewayContent[opening.zone]} onDone={() => arrive(opening.zone)} />}
    </div>
  );
}
