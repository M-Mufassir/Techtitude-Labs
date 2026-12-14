/* Development services page. Layout and wording follow the Services mockup. */
import Reveal from "../components/Reveal";
import { StudioBanner, StudioFigures, StudioHero, StudioIcon, StudioTile, TwoTone, studioLilacBand, studioWhiteBand } from "../components/studio";
import { servicesBuildCards, servicesPage, servicesSteps } from "../data/content";
import { useBlock } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";
/* The supplied artwork, with the plain background made transparent. */

const heading = "font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-[2.6rem]";

/* The dark band: white cards, and a light heading. */
const deepBand = "bg-deep py-14 md:py-20 [--color-tile:#fff] [--notch:#3e0b68]";

function Hero() {
  const photo = usePhotos("servicesImages");
  const stats = useNumbers("studioNumbers", "servicesTop");
  return <StudioHero {...servicesPage.hero} stats={stats} art={{ src: photo.hero, alt: "A developer with a headset at a desk, writing code on a laptop and a monitor", width: 701, height: 648 }} />;
}

function SectionTitle({ label, title, lead, light }: { label: string; title: string; lead?: string; light?: boolean }) {
  return (
    <Reveal className={cn("relative mb-10 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-16", light && "text-white [--color-soft:#d9c9ee]")}>
      <div>
        <p className={cn("mb-2 text-lg font-semibold", light ? "text-[#d9c9ee]" : "text-brand")}>{label}</p>
        <h2 className={heading}>{title}</h2>
      </div>
      {lead && <p className="max-w-md leading-relaxed text-soft lg:justify-self-end">{lead}</p>}
      <StudioIcon name={lead ? "swirl" : "asterisk"} className={cn("absolute hidden lg:block", lead ? "left-[40%] top-1 h-20 w-20 rotate-[25deg]" : "left-[52%] top-2 h-12 w-12")} />
    </Reveal>
  );
}

function Build() {
  const cards = useBlock("servicesBuildCards", servicesBuildCards);

  return (
    <section className={studioLilacBand}>
      <div className="wrap">
        <SectionTitle label="Our Services" title="What We Build & Deliver" lead="Vetted engineering teams working across the entire software development lifecycle." />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <li key={card.title}>
              <Reveal delay={(i % 3) * 0.07} className="h-full">
                <StudioTile title={card.title} desc={card.desc} icon={<StudioIcon name={card.icon} className="h-16 w-16" />} to="/studio/contact" label={`Ask us about ${card.title}`} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Each step has a large number badge; in one row, a dotted curved arrow leads from badge to badge. */
function HowWeWork() {
  const steps = useBlock("servicesSteps", servicesSteps);

  return (
    <section className={deepBand}>
      <div className="wrap">
        <SectionTitle label="How We Work" title="Our Proven Development Process" light />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              {i < steps.length - 1 && i % 4 !== 3 && (
                <span aria-hidden="true" className="absolute -right-10 left-[6.75rem] top-0 hidden h-8 text-[#e58cf7] lg:block">
                  <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-full w-full overflow-visible" fill="none">
                    <path d="M0 28Q50 -4 100 28" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="0.1 9" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <svg viewBox="0 0 16 16" className="absolute -right-1.5 top-5 h-4 w-4 rotate-[20deg]" fill="currentColor">
                    <path d="M2 1.5 15 8 2 14.5 5 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
              <Reveal delay={i * 0.07} className="relative h-full pt-10">
                <p className="absolute left-6 top-0 flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-white bg-linear-to-br from-[#c04be0] to-brand leading-none text-white">
                  <span className="text-xs font-medium">Step</span>
                  <span className="mt-1 font-display text-[1.7rem] font-bold">{String(i + 1).padStart(2, "0")}</span>
                </p>
                <article className="card h-full px-6 pb-6 pt-14">
                  <h3 className="text-[1.45rem] font-semibold leading-tight"><TwoTone text={step.title} /></h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-soft">{step.desc}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Tile positions on the blank artwork. */
const places = [
  "md:left-[8.7%] md:top-[22.1%] md:h-[35.8%] md:w-[26.9%]",
  "md:left-[63.7%] md:top-[22.1%] md:h-[35.8%] md:w-[36.2%]",
  "md:left-[0.1%] md:top-[64.3%] md:h-[35.7%] md:w-[26.2%]",
  "md:left-[68.6%] md:top-[64.3%] md:h-[35.7%] md:w-[31.3%]",
];

export default function Services() {
  const photo = usePhotos("servicesImages");
  const why = useNumbers("studioNumbers", "servicesWhy");
  return (
    <>
      <Hero />
      <Build />
      <HowWeWork />
      <StudioFigures
        title="Why Partners Trust Our Engineering"
        art={{ src: photo.mosaic, alt: "A designer with glasses showing a wireframe on a tablet", width: 1477, height: 498 }}
        figures={why}
        places={places}
        split="lg:grid-cols-[0.34fr_0.66fr]"
        className={studioWhiteBand}
      />
      <div className="bg-[#ece2f9]">
        <StudioBanner {...servicesPage.banner} />
      </div>
    </>
  );
}
