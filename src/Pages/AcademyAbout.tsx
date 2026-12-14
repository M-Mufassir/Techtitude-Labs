/* About page for the Academy side. Layout follows src/Reference/About Us.jpeg. */
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { ArrowNotch, Banner, Icon, useAcademyTheme, heroHeight, whiteBand } from "../components/academy";
import { cn } from "../lib/utils";
import { Head, Journey, Numbers, Team } from "../components/aboutSections";
import targetIcon from "../assets/academy/icons/target.webp";
import globeIcon from "../assets/academy/icons/globe.webp";
import spiralIcon from "../assets/academy/icons/spiral.webp";
import arrowCurve from "../assets/academy/icons/arrow-curve.webp";
import { academyHero, values } from "../data/content";
import { useBlock } from "../lib/api";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";

const principles = [
  { icon: targetIcon, title: "Built on Real Projects", desc: "Grooms elite talent, using real-world architectures and constraints sourced directly from our Studio's active client projects.", to: "/builds" },
  { icon: spiralIcon, title: "From Theory to Career", desc: "One structured track: build the theory, prove it in your A/L and O/L practicals, then step into real software work.", to: "/courses" },
  { icon: globeIcon, title: "Industry-Expert Mentors", desc: "Build alongside industry veterans in intense, focused sessions.", to: "/workshops" },
];

function Hero() {
  const photo = usePhotos("academyAboutImages");
  const hero = useBlock("academyHero", academyHero);
  const [founded] = useNumbers("academyNumbers", "aboutTop");
  return (
    <section className={cn("overflow-hidden pt-28 md:pt-32", heroHeight)}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        <div className="rise">
          <h1 className="font-display text-[2.1rem] font-bold leading-[1.14] tracking-tight text-deep sm:text-[3.8rem] lg:text-[3.3rem] xl:text-[3.6rem]">
            Empowering Minds,
            <br />
            Shaping the{" "}
            <span className="relative inline-block">
              Future
              <svg aria-hidden="true" viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="absolute -bottom-2 left-0 h-3 w-full text-[#12b5d6]">
                <path d="M3 8C58 2 142 2 197 6" />
              </svg>
            </span>
          </h1>
          <p className="mt-7 max-w-lg leading-relaxed text-soft">{hero.subtitle}</p>
          <div className="mt-7">
            <Button to="/academy/about#story" arrow className="px-7">Explore Our Story</Button>
          </div>
        </div>

        {/* The artwork has a blank card at lower left; the founding year sits on it. */}
        <div className="rise relative mx-auto w-full max-w-[36rem] [container-type:inline-size] [animation-delay:0.12s] lg:max-w-none">
          <img src={photo.hero} alt="A smiling student with a backpack holding a laptop and giving a thumbs up" width={966} height={712} className="h-auto w-full" />
          <Link to="/academy/about#story" aria-label={`${founded.label}: ${founded.value}. Read our journey`} className="absolute left-[1%] top-[75.3%] flex h-[18%] w-[25.3%] flex-col justify-center rounded-2xl pl-[2.5cqw]">
            <span className="font-display text-[length:max(4.6cqw,15px)] font-bold leading-none text-deep">{founded.value}</span>
            <span className="mt-[0.6cqw] text-[length:max(1.9cqw,11px)] leading-tight text-soft">{founded.label}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Principles() {
  return (
    <section className={whiteBand}>
      <div className="wrap">
        <Head
          eyebrow="Our Core Principles"
          title={<>What Drives Our Academy <Icon src={arrowCurve} className="hidden h-10 w-12 align-bottom lg:inline-block" /></>}
          lead="Techtitude Labs was forged in 2026 with a singular philosophy: you cannot teach modern technology effectively if you are not actively building it."
        />
        <ul className="grid gap-5 lg:grid-cols-3">
          {principles.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.07} className="h-full">
                <article className="relative h-full rounded-3xl bg-tile p-6">
                  <Icon src={p.icon} className="h-12 w-12" />
                  <h3 className="mt-5 text-lg font-semibold leading-snug">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft">{p.desc}</p>
                  <ArrowNotch to={p.to} label={p.title} top small />
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-8">
          <h3 className="text-lg font-semibold">Core values, not wall art.</h3>
          <ul className="mt-4 flex flex-wrap gap-2 lg:flex-nowrap lg:justify-between lg:gap-1.5">
            {values.map((v) => (
              <li key={v} className="whitespace-nowrap rounded-full bg-tile px-4 py-2 text-sm font-medium text-deep lg:px-2 lg:text-xs xl:px-3 xl:text-sm">{v}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export default function AcademyAbout() {
  const photo = usePhotos("academyAboutImages");
  useAcademyTheme();

  return (
    <>
      <Hero />
      <Principles />
      <Numbers />
      <Team />
      <Journey />
      <Banner art={photo.banner} alt="A smiling student with a backpack holding notebooks" title="Join our community of future leaders" lead="Ready to take your next academic step? Connect with our team today." className="bg-white py-14 md:py-20" />
    </>
  );
}
