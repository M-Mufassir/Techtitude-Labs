import { useRef } from "react";
import { motion } from "framer-motion";
import whiteLogo from "../assets/Icon/Footer.webp"; // all white, so it reads on both colours

// The welcome shown after a card is chosen: the side's colour opens from the click,
// the words arrive one at a time, then the homepage takes over.

const EASE = [0.16, 1, 0.3, 1] as const;
const HOLD_S = 5.2; // how long the welcome stays before the homepage opens

const BACKGROUNDS = {
  academy:
    "radial-gradient(70% 80% at 85% 0%, #2490f2, transparent 70%), radial-gradient(65% 75% at 0% 100%, #0875d1, transparent 70%), #0b3a94",
  dev: "radial-gradient(70% 80% at 85% 0%, #8b3cf0, transparent 70%), radial-gradient(65% 75% at 0% 100%, #6a1fb1, transparent 70%), #2f0a5c",
};

type Props = {
  zone: "academy" | "dev";
  origin: { x: number; y: number };
  copy: { welcome: string; tagline: string; note: string };
  onDone: () => void;
};

export default function GatewayEntry({ zone, origin, copy, onDone }: Props) {
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };

  const at = `at ${origin.x}px ${origin.y}px`;
  const radius = Math.hypot(window.innerWidth, window.innerHeight);
  const appear = (delay: number) => ({
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });

  return (
    <motion.div
      role="dialog"
      aria-label={copy.welcome}
      initial={{ clipPath: `circle(0px ${at})` }}
      animate={{ clipPath: `circle(${radius}px ${at})` }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center text-white"
      style={{ background: BACKGROUNDS[zone] }}
    >
      {/* the same soft corner shapes as the gateway behind */}
      <svg aria-hidden viewBox="0 0 2087 754" preserveAspectRatio="none" className="absolute inset-0 h-full w-full fill-white">
        <path d="M0 0h470C400 70 300 60 215 150 140 232 70 250 0 340Z" opacity=".07" />
        <path d="M2087 0v420c-90-60-190-40-280-90 40-120 180-170 190-330Z" opacity=".06" />
        <path d="M0 754V520c90 60 120 170 280 234Z" opacity=".07" />
        <path d="M2087 754V610c-150 10-260 60-330 144Z" opacity=".06" />
      </svg>

      <motion.div {...appear(0.6)} className="relative">
        <img src={whiteLogo} alt="Techtitude Labs" className="h-16 w-auto md:h-24" />
      </motion.div>
      <motion.h2 {...appear(0.95)} className="relative mt-[5vh] font-display text-[clamp(1.35rem,2.6vw,2.75rem)] font-medium">
        {copy.welcome}
      </motion.h2>
      <p className="relative mt-3 flex flex-col gap-x-[0.3em] font-display text-[clamp(3.25rem,8vw,9rem)] font-bold leading-[1.05] tracking-tight sm:flex-row sm:flex-wrap sm:justify-center">
        {copy.tagline.split(" ").map((word, i) => (
          <motion.span key={word} {...appear(1.45 + i * 0.6)}>
            {word}
          </motion.span>
        ))}
      </p>
      <motion.p {...appear(3.3)} className="relative mt-6 max-w-[34ch] text-balancetext-[clamp(1rem,1.5vw,1.5rem)] leading-relaxed text-white/85">
        {copy.note}
      </motion.p>

      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-4">
        <span aria-hidden className="block h-[3px] w-48 overflow-hidden rounded-full bg-white/20">
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: HOLD_S, ease: "linear" }} onAnimationComplete={finish} className="block h-full origin-left bg-white" />
        </span>
        <button type="button" autoFocus onClick={finish} className="cursor-pointer rounded-xl border border-white/30 px-6 py-2 text-sm text-white/85 hover:border-white/70 hover:text-white">
          Skip
        </button>
      </div>
    </motion.div>
  );
}
