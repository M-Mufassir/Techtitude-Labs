/* Development Studio landing page. Layout and wording follow src/Reference/R-16.jpeg. */
import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { ArrowNotch, ReviewStrip } from "../components/academy";
import { StudioBanner, StudioIcon, StudioTile, studioLilacBand, studioWhiteBand } from "../components/studio";
import { Burst } from "../components/Doodles";
import { studioCapabilities as defaultCapabilities, studioHero, studioMockup } from "../data/content";
import { useBlock, useTeam, useReviews } from "../lib/api";
import { teamMembersImages } from "../assets/images";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";
/* The supplied artwork, with the plain background made transparent. */
/* Cut from the mockup itself, so they are low resolution. */

const heading = "font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl";

function Hero() {
  const photo = usePhotos("studioHomeImages");
  const hero = useBlock("studioHero", studioHero);
  const [projects, engineers] = useNumbers("studioNumbers", "homeTop");
  const team = useTeam();
  const [marked, ...rest] = hero.titleHighlight.trim().split(" ");
  const faces = team
    .map((m, i) => m.photoUrl || (i < 4 ? teamMembersImages[`image-${i + 1}` as keyof typeof teamMembersImages] : ""))
    .filter(Boolean)
    .slice(0, 5);

  /* From lg up the hero fits the first screen: both columns end on one line, and the artwork and type shrink with short windows. */
  return (
    <section className="overflow-hidden pt-28 md:pt-32 lg:flex lg:min-h-[min(100svh,46rem)] lg:flex-col lg:justify-center lg:pb-6 lg:pt-24">
      <div className="wrap grid items-end gap-10 lg:grid-cols-2 lg:gap-8">
        <div className="rise relative">
          <h1 className="font-display text-[2.6rem] font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-[length:min(3rem,9svh)] xl:text-[length:min(4rem,9svh)]">
            {hero.titleLine1} <span className="hl">{marked}</span> {rest.join(" ")}
          </h1>
          <Burst className="absolute -top-6 right-2 hidden h-12 w-12 -rotate-12 text-azure lg:block" />
          <p className="mt-6 max-w-md leading-relaxed text-soft lg:mt-[min(3svh,1.5rem)]">{hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-[min(4svh,2rem)]">
            <Button to="/studio/contact" className="px-8">{hero.primaryCta}</Button>
            <Link to="/portfolio" className="inline-flex items-center gap-2 py-2 font-semibold text-brand">
              {hero.secondaryCta} <ArrowUpRight size={18} />
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1.6fr] lg:mt-[min(5svh,2.5rem)]">
            <li className="rounded-2xl bg-ice p-4">
              <StudioIcon name="code" className="h-8 w-9" />
              <p className="mt-3 text-sm font-medium leading-snug">{hero.badge}</p>
            </li>
            <li className="rounded-2xl bg-ice p-4">
              <p className="font-display text-3xl font-bold leading-none text-deep">{projects.value}</p>
              <p className="mt-2 text-sm font-medium leading-snug">{projects.label}</p>
            </li>
            <li className="relative col-span-2 rounded-2xl bg-tile p-4 pr-12 sm:col-span-1">
              <ul aria-hidden="true" className={cn("grid h-full w-fit content-center gap-1.5", faces.length === 4 ? "grid-cols-4 sm:grid-cols-2" : "grid-cols-3")}>
                {faces.map((src) => (
                  <li key={src} className="h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-brand">
                    <img src={src} alt="" className="h-full w-full origin-[50%_48%] scale-[1.8] object-cover object-top" />
                  </li>
                ))}
              </ul>
              <Link to="/studio/about#team" aria-label="Meet the team" className="absolute right-3 top-3 rounded-full p-1 text-brand hover:bg-white">
                <ArrowUpRight size={22} />
              </Link>
            </li>
          </ul>
        </div>

        {/* The engineer count sits on the lower right of the artwork's panel. */}
        <div className="rise relative mx-auto w-full max-w-[34rem] [animation-delay:0.12s] [container-type:inline-size] lg:mx-0 lg:w-[min(100%,calc((100svh-7.5rem)*690/640))] lg:max-w-none lg:justify-self-end">
          <img src={photo.hero} alt="A smiling developer with glasses and a backpack, holding a laptop" width={690} height={640} className="h-auto w-full" />
          <p className="absolute bottom-[4%] right-[4%] text-right text-white [text-shadow:0_1px_8px_rgb(40_0_80/0.6)]">
            <span className="block font-display text-[length:7cqw] font-bold leading-none">{engineers.value}</span>
            <span className="text-[length:max(2.6cqw,11px)]">{engineers.label}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const capabilities = useBlock("studioCapabilities", defaultCapabilities);

  return (
    <section className={studioLilacBand}>
      <div className="wrap">
        <Reveal className="relative mb-10 grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className={cn(heading, "max-w-lg")}>An Easier Way to Build and Scale Software</h2>
          <p className="max-w-md leading-relaxed text-soft lg:justify-self-end">
            When businesses have access to dedicated agile dev teams, they have the freedom to ship changes and scale with confidence.
          </p>
          <StudioIcon name="swirl" className="absolute left-[45%] top-2 hidden h-20 w-20 rotate-[25deg] lg:block" />
        </Reveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap, i) => (
            <li key={cap.title}>
              <Reveal delay={i * 0.07} className="h-full">
                <StudioTile title={cap.title} desc={cap.desc} icon={<StudioIcon name={cap.icon} className="h-16 w-16" />} to="/services" label={`${cap.title}: see our services`} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* The artwork has blank tiles; the three figures sit on them from md up, and below it on phones. */
function WhyUs() {
  const photo = usePhotos("studioHomeImages");
  const figures = useNumbers("studioNumbers", "homeWhy");
  const places = [
    "md:left-[51.4%] md:top-[12.6%] md:h-[26.6%] md:w-[17.1%]",
    "md:left-[57.8%] md:top-[42.9%] md:h-[26.6%] md:w-[21.1%]",
    "md:left-[51.4%] md:top-[73.2%] md:h-[26.6%] md:w-[17.9%]",
  ];

  return (
    <section className={cn("overflow-hidden", studioWhiteBand)}>
      <div className="wrap">
        <Reveal className="relative z-10">
          <h2 className={cn(heading, "max-w-[19rem] sm:max-w-sm lg:text-[2.75rem]")}>Why Choose Our Engineering?</h2>
        </Reveal>
        <Reveal className="relative mt-4 grid grid-cols-3 gap-3 [container-type:inline-size] md:mt-0 md:block lg:-mt-8">
          <img src={photo.mosaic} alt="A smiling designer with glasses showing a wireframe on a tablet" width={1509} height={557} loading="lazy" className="col-span-3 h-auto w-full" />
          <dl className="contents">
            {figures.map((c, i) => (
              <div key={i} className={cn("flex flex-col-reverse justify-center gap-1 rounded-2xl bg-brand p-3 text-white md:absolute md:rounded-none md:bg-transparent md:px-[1.6cqw] md:py-0", places[i])}>
                <dt className="text-xs leading-snug md:text-[length:max(1.3cqw,11px)]">{c.label}</dt>
                <dd className="font-display text-3xl font-bold leading-none md:text-[length:3.4cqw]">{c.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

/* The same scrolling review cards as the Academy pages. */
function Reviews() {
  const added = useReviews("studio");
  return (
    <ReviewStrip reviews={added.length ? added : studioMockup.reviews} className="bg-deep py-16 md:py-20">
      <Reveal className="mb-8 grid gap-4 text-white [--color-soft:#d9c9ee] lg:grid-cols-2 lg:items-center lg:gap-16">
        <h2 className={heading}>
          What Our Partners Say{" "}
          <span aria-hidden="true" className="inline-flex align-middle">
            {Array.from({ length: 5 }, (_, s) => <Star key={s} size={22} className="fill-[#ffc21f] text-[#ffc21f]" />)}
          </span>
        </h2>
        <p className="max-w-md leading-relaxed text-soft lg:justify-self-end">{added.length ? "What our partners say about working with us." : "Sample reviews, shown for the layout until feedback from our partners takes their place."}</p>
      </Reveal>
    </ReviewStrip>
  );
}

function Insights() {
  const photo = usePhotos("studioHomeImages");
  const postImages = [photo.post1, photo.post2, photo.post3];
  return (
    <section className={studioLilacBand}>
      <div className="wrap grid gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-[1.1fr_1fr_1fr_1fr]">
        <Reveal className="relative sm:col-span-2 md:col-span-3 xl:col-span-1">
          <h2 className={cn(heading, "lg:text-4xl")}>Useful Tech Insights &amp; Updates</h2>
          <StudioIcon name="asterisk" className="absolute right-2 top-1 hidden h-9 w-9 xl:block" />
        </Reveal>
        {studioMockup.posts.map((title, i) => (
          <Reveal key={title} delay={i * 0.07} className="h-full">
            <article className="card relative h-full p-3 pb-5">
              <img src={postImages[i]} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />
              <h3 className="mt-4 min-h-12 pl-2 pr-16 font-semibold leading-snug">{title}</h3>
              <ArrowNotch small to="/portfolio" label={title} icon={<ArrowUpRight size={22} />} />
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function StudioHome() {
  return (
    <>
      <Hero />
      <Services />
      <WhyUs />
      <Reviews />
      <Insights />
      <div className="bg-white">
        <StudioBanner />
      </div>
    </>
  );
}
