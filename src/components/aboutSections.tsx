/* Sections of the Academy About page. Layout follows src/Reference/About Us.jpeg. */
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import TeamShowcase from "./TeamShowcase";
import { ArrowNotch, Icon, blueBand, navyBand } from "./academy";
import arrowCurve from "../assets/academy/icons/arrow-curve.webp";
import asterisk from "../assets/academy/icons/asterisk.webp";
import sparkles from "../assets/academy/icons/sparkles.webp";
import { fileStructure } from "../data/content";
import { useTeam } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";

const gradeCount = fileStructure.length;
const moduleCount = fileStructure.reduce((total, grade) => total + grade.children.length, 0);

const journey = [
  { year: "Q1 2026", title: "The Inception", desc: "Techtitude Labs was founded on a simple bet: fuse hands-on industry engineering with modern, practical teaching — no fluff, no outdated syllabus.", slot: "journey1" as const, to: "/academy/about#team", action: "Meet the team" },
  { year: "Q3 2026", title: "Academy Launch", desc: "Rolling out our first cohort-based programs, built directly from patterns and constraints pulled out of active Studio projects — not textbook theory.", slot: "journey2" as const, to: "/academy", action: "See the Academy" },
  { year: "What's Next", title: "The Dual-Core Matrix", desc: "Scaling both divisions in tandem — more students, more client systems, one continuous feedback loop between what we teach and what we ship.", slot: "journey3" as const, to: "/academy/contact", action: "Grow with us" },
];

export function Head({ eyebrow, title, lead, doodle, dark }: { eyebrow: string; title: ReactNode; lead?: ReactNode; doodle?: ReactNode; dark?: boolean }) {
  return (
    <Reveal className="relative mb-8 grid items-end gap-4 md:mb-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <p className={cn("text-sm font-semibold", dark ? "text-[#3fd0ee]" : "text-brand")}>{eyebrow}</p>
        <h2 className={cn("mt-2 font-display text-3xl font-bold leading-tight tracking-tight sm:text-[2.6rem]", dark ? "text-white" : "text-deep")}>{title}</h2>
      </div>
      {lead && <p className="max-w-md leading-relaxed text-soft lg:justify-self-end">{lead}</p>}
      {doodle}
    </Reveal>
  );
}

/* The artwork (src/Reference/R-13.jpeg) has three blank tiles. The counts sit on them from md up; phones show the photo, with the counts below. */
export function Numbers() {
  const photo = usePhotos("academyAboutImages");
  const team = useTeam();
  /* Counted from the syllabus and the team list, so they stay true as those change. */
  const [grades, modules, people] = useNumbers("academyNumbers", "aboutNumbers");
  const counts = [
    { value: grades.value || gradeCount, label: grades.label, place: "bg-brand md:left-[49.75%] md:top-[4.5%] md:h-[43%] md:w-[22.6%]" },
    { value: modules.value || moduleCount, label: modules.label, place: "bg-[#0e93b8] md:left-[49.75%] md:top-[56.6%] md:h-[43%] md:w-[22.6%]" },
    { value: people.value || team.length, label: people.label, place: "bg-[#1c3796] md:left-[74.6%] md:top-[56.6%] md:h-[43%] md:w-[22.6%]" },
  ];

  return (
    <section className={cn("overflow-hidden", blueBand)}>
      <div className="wrap">
        <Head
          eyebrow="Our Academy in Numbers"
          title={<>What We Are Building <Icon src={sparkles} className="inline h-9 w-9" /></>}
        />
        <Reveal className="relative grid grid-cols-3 gap-3 [container-type:inline-size] md:block">
          <img src={photo.numbers} alt="A group of smiling students holding notebooks and tablets" width={1825} height={442} loading="lazy" className="col-span-3 aspect-[87/44] w-full object-cover object-left md:aspect-auto md:h-auto" />
          <dl className="contents">
            {counts.map((c) => (
              <div key={c.place} className={cn("flex flex-col-reverse items-center justify-center rounded-2xl p-3 text-center text-white md:absolute md:rounded-none md:bg-transparent md:p-1", c.place)}>
                <dt className="text-xs leading-snug md:text-[length:max(1.3cqw,11px)]">{c.label}</dt>
                <dd className="font-display text-4xl font-bold leading-none md:mb-[0.4cqw] md:text-[length:4.2cqw]">{c.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export function Team() {
  return (
    <section id="team" className={cn("scroll-mt-24", navyBand)}>
      <div className="wrap">
        <Head
          eyebrow="The People Behind It"
          title="Meet the Team"
          dark
          doodle={<Icon src={arrowCurve} className="absolute bottom-0 right-0 hidden h-14 w-16 rotate-[70deg] lg:block" />}
        />
        <TeamShowcase />
      </div>
    </section>
  );
}

export function Journey() {
  const photo = usePhotos("academyAboutImages");
  return (
    <section id="story" className={cn("scroll-mt-24", blueBand)}>
      <div className="wrap">
        <Head
          eyebrow="Our Journey & Insights"
          title={<>Our Journey Starts Now <Icon src={asterisk} className="inline h-8 w-8" /></>}
          lead="2026 marks year one. Here's the roadmap we're building toward — not a highlight reel of the past, but a commitment to what's next."
        />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {journey.map((step, i) => (
            <li key={step.year}>
              <Reveal delay={i * 0.07} className="h-full">
                <article className="relative flex h-full flex-col rounded-3xl bg-tile p-2.5 pb-16">
                  <img src={photo[step.slot]} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />
                  <p className="mx-2 mt-3 self-start rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-xs font-medium text-brand">{step.year}</p>
                  <h3 className="mt-2 px-2 text-base font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-1 px-2 text-[13px] leading-relaxed text-soft">{step.desc}</p>
                  <ArrowNotch to={step.to} label={step.action} small />
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mx-auto mt-8 max-w-2xl rounded-3xl bg-tile px-6 py-5 text-center leading-relaxed text-soft">
          We're not pretending to be a legacy institution. We're a new team, moving fast, building in public, and inviting early students and clients to grow with us from the ground floor.
        </Reveal>
      </div>
    </section>
  );
}
