import type { CSSProperties } from "react";
import { workshopSessionImages } from "../assets/images";
import devPhoto from "../assets/gateway/dev-photo.jpg"; // Unsplash stock photo (free to use); replace it from the dashboard with a photo of your own team
import { orBuiltin, useBlock } from "../lib/api";

// Background "stages" for the two halves of the home gateway. Premium = restraint: full-bleed photography,
// slow movement on one easing curve, film grain, no particles or neon.
//
// Both stages read CSS variables that the gateway sets on each side while the pointer moves:
//   --px / --py : pointer position in the side, -1 … 1 (drives parallax)
//   --mx / --my : pointer position in px (drives the cursor-lit blueprint grid)

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

// Photos can be replaced from the dashboard (Site → Home gateway); the built-in ones are used until then.
function useGatewayImages() {
  const saved = useBlock<{ academyPhoto?: string; studioPhoto?: string }>("gatewayImages", {});
  return {
    academy: orBuiltin(saved.academyPhoto, workshopSessionImages["workshop-1"]),
    studio: orBuiltin(saved.studioPhoto, devPhoto),
  };
}

const gridMask = "radial-gradient(260px circle at var(--mx, 50%) var(--my, 60%), #000 0%, transparent 100%)";

/** Academy: a real classroom photo, cooled to cyan/navy, slowly drifting. A blueprint grid is revealed under the cursor. */
export function AcademyStage({ active }: { active: boolean }) {
  const { academy } = useGatewayImages();
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* photo (parallax wrapper -> slow Ken Burns on the image) */}
      <div className="absolute -inset-[4%]" style={{ transform: "translate3d(calc(var(--px, 0) * -16px), calc(var(--py, 0) * -10px), 0)", transition: `transform 0.9s ${EASE}` }}>
        <img
          src={academy}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            opacity: active ? 0.62 : 0.12,
            filter: "grayscale(1) contrast(1.08) brightness(0.9)",
            transition: `opacity 1.2s ${EASE}`,
            animation: "gw-kenburns 26s ease-in-out infinite alternate",
            animationPlayState: active ? "running" : "paused",
          }}
        />
      </div>

      {/* duotone: cyan highlights falling to deep navy */}
      <div className="absolute inset-0 mix-blend-multiply" style={{ background: "linear-gradient(135deg, #1b9bd6 0%, #0b3a5e 55%, #050b18 100%)" }} />
      {/* keep the headline (top) and the title/button (bottom) readable */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(7,11,20,0.72) 0%, transparent 42%)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #000614 4%, rgba(7,11,20,0.8) 34%, rgba(7,11,20,0.15) 72%, transparent)" }} />

      {/* blueprint grid, visible only where the cursor lights it */}
      <div
        className="gw-grid absolute inset-0"
        style={{ "--gc": "rgba(92,200,255,0.22)", opacity: active ? 1 : 0, transition: "opacity 0.8s", maskImage: gridMask, WebkitMaskImage: gridMask } as CSSProperties}
      />

      {/* edge light along the top of the open side */}
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(92,200,255,0.85), transparent)", opacity: active ? 1 : 0, transition: `opacity 1s ${EASE}` }} />

      <div className="gw-grain" />
    </div>
  );
}

/** Development: a dark, moody photo of code on a laptop, recoloured violet and drifting the opposite way to Academy. */
export function DevStage({ active }: { active: boolean }) {
  const { studio } = useGatewayImages();
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* photo (parallax wrapper -> slow Ken Burns on the image) */}
      <div className="absolute -inset-[4%]" style={{ transform: "translate3d(calc(var(--px, 0) * -16px), calc(var(--py, 0) * -10px), 0)", transition: `transform 0.9s ${EASE}` }}>
        <img
          src={studio}
          alt=""
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            objectPosition: "58% 50%",
            opacity: active ? 0.72 : 0.14,
            filter: "grayscale(0.3) contrast(1.1) brightness(0.95)",
            transition: `opacity 1.2s ${EASE}`,
            animation: "gw-kenburns-rev 28s ease-in-out infinite alternate",
            animationPlayState: active ? "running" : "paused",
          }}
        />
      </div>

      {/* duotone: violet highlights falling to near-black */}
      <div className="absolute inset-0 mix-blend-color" style={{ background: "linear-gradient(135deg, rgba(157,78,221,0.6), rgba(40,12,80,0.7))" }} />
      <div className="absolute inset-0 mix-blend-multiply" style={{ background: "linear-gradient(225deg, #9a4fe0 0%, #2d1054 55%, #08040f 100%)" }} />
      {/* keep the headline (top) and the title/button (bottom) readable */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(7,11,20,0.72) 0%, transparent 42%)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #000614 4%, rgba(7,11,20,0.8) 34%, rgba(7,11,20,0.15) 72%, transparent)" }} />

      {/* cursor-lit grid */}
      <div
        className="gw-grid absolute inset-0"
        style={{ "--gc": "rgba(179,123,232,0.22)", opacity: active ? 1 : 0, transition: "opacity 0.8s", maskImage: gridMask, WebkitMaskImage: gridMask } as CSSProperties}
      />

      {/* edge light along the top of the open side */}
      <div className="absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(179,123,232,0.85), transparent)", opacity: active ? 1 : 0, transition: `opacity 1s ${EASE}` }} />

      <div className="gw-grain" />
    </div>
  );
}
