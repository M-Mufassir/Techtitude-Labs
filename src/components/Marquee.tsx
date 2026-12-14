import type { ReactNode } from "react";

/** Endless horizontal strip. Pauses on hover; stands still for reduced-motion visitors (global CSS). */
export default function Marquee({ children, speed = 30 }: { children: ReactNode; speed?: number }) {
  return (
    <div className="mask-edges flex w-full overflow-hidden">
      <div className="flex w-max whitespace-nowrap hover:[animation-play-state:paused]" style={{ animation: `marquee ${speed}s linear infinite` }}>
        <div className="flex items-center gap-12 pr-12">{children}</div>
        <div className="flex items-center gap-12 pr-12" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
