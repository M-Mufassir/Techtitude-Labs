import { cn } from "../lib/utils";

/* Hand-drawn accents. All decorative, all drawn in currentColor. */

function Doodle({ viewBox, className, width = 3, children }: { viewBox: string; className?: string; width?: number; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("pointer-events-none", className)}>
      {children}
    </svg>
  );
}

/** Looping arrow. */
export const Swirl = ({ className }: { className?: string }) => (
  <Doodle viewBox="0 0 100 80" className={className} width={2.5}>
    <path d="M94 6C92 34 74 52 56 52c-14 0-18-16-6-20 14-4 18 18 4 28-10 7-28 8-46 3" />
    <path d="M20 52 7 63l15 9" />
  </Doodle>
);

/** Three emphasis strokes. */
export const Burst = ({ className }: { className?: string }) => (
  <Doodle viewBox="0 0 60 60" className={className} width={6}>
    <path d="M10 6l8 20M38 8l-4 20M55 32 38 41" />
  </Doodle>
);

export const Asterisk = ({ className }: { className?: string }) => (
  <Doodle viewBox="0 0 40 40" className={className} width={4}>
    <path d="M20 4v32M6 11l28 18M34 11 6 29" />
  </Doodle>
);

/** Faint line drawings of the trade, scattered over the colour blocks. */
export const CodeSketch = ({ className }: { className?: string }) => (
  <Doodle viewBox="0 0 120 80" className={className} width={1.8}>
    <path d="M24 22 8 38l16 16M46 22l16 16-16 16M40 16 30 62" />
    <path d="M78 14h30v22H78zM86 8v6M100 8v6M86 36v6M100 36v6M72 20h6M72 30h6M108 20h6M108 30h6" />
    <circle cx="90" cy="62" r="9" />
    <path d="M90 49v4M90 71v4M77 62h4M99 62h4" />
  </Doodle>
);
