/* Layout follows src/Reference/workshop.jpeg. */
import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Award, CalendarDays, Clock, MapPin, User, Users, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { ArrowNotch, Icon, ReviewStrip, useAcademyTheme, heroHeight } from "../components/academy";
/* Cut from src/Reference/R-7.jpeg and R-8.jpeg; their cards and panel are left blank for the text below. */
import spiralIcon from "../assets/academy/icons/spiral.webp";
import globeIcon from "../assets/academy/icons/globe.webp";
import targetIcon from "../assets/academy/icons/target.webp";
import sparkles from "../assets/academy/icons/sparkles.webp";
import asterisk from "../assets/academy/icons/asterisk.webp";
import arrowLoop from "../assets/academy/icons/arrow-loop.webp";
import { useTestimonials, useWorkshops, type Workshop } from "../lib/api";
import { signupLink, startsAt, statusOf, upcomingFirst } from "../lib/workshops";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";

const reasons = [
  { title: "Hands-On Lab Practice", text: "Practicals covering number systems, logic gates, HTML and programming fundamentals.", to: "/courses#syllabus", icon: spiralIcon },
  { title: "Industry-Expert Mentors", text: "Build alongside industry veterans in intense, focused sessions.", to: "/academy/about#team", icon: globeIcon },
  { title: "Real-World Projects", text: "Build your first webpage and see what other students have made.", to: "/student-showcase", icon: targetIcon },
];

const instructorName = (w: Workshop) => w.instructor.replace(/^Instructor\s*-\s*/i, "");

/* Same bands as the courses page: white, light blue, dark navy reviews, white. */
const blueBand = "bg-[#e1ecff] py-14 md:py-20 [--color-tile:#fff] [--notch:#e1ecff]";
const whiteBand = "bg-white py-14 md:py-20 [--color-tile:#eef4ff] [--notch:#fff]";

function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("scroll-mt-24 pt-14 md:pt-20", className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

function Heading({ className, children }: { className?: string; children: ReactNode }) {
  return <h2 className={cn("font-display text-3xl font-bold leading-tight tracking-tight text-deep sm:text-[2.5rem]", className)}>{children}</h2>;
}

function Hero({ workshops, next }: { workshops: Workshop[]; next?: Workshop }) {
  const photo = usePhotos("workshopsImages");
  const instructors = new Set(workshops.map(instructorName).filter(Boolean)).size;
  const places = [...new Set(workshops.map((w) => w.location).filter(Boolean))];
  const highlights: { title: string; text: string; icon: LucideIcon }[] = [
    { title: "Live Lab Sessions", text: `${workshops.length} workshops`, icon: Video },
    { title: "Certificate", text: "On completion", icon: Award },
    { title: "Expert Instructors", text: `${instructors} instructor${instructors === 1 ? "" : "s"}`, icon: Users },
  ];
  /* Text on the artwork's four blank cards. Sizes and positions are relative to the artwork's width. */
  const artCards = [
    { title: "Live practicals", text: "Learn by doing", at: "left-[4.3%] top-[24.6%] w-[18.5%]" },
    { title: "Certificate", text: "On completion", at: "left-[77.3%] top-[34%] w-[20%]" },
    { title: "O/L ICT", text: "Grade 10 & 11", at: "left-[3.6%] top-[73.6%] w-[20%]" },
    { title: places[0] ?? "In person", text: "Workshop venue", at: "left-[70.5%] top-[84.7%] w-[20.5%]" },
  ];

  return (
    <section className={cn("overflow-hidden pt-28 md:pt-32", heroHeight)}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="rise">
          <h1 className="font-display text-[2.35rem] font-bold leading-[1.12] tracking-tight text-deep sm:text-6xl lg:text-[3.2rem] xl:text-6xl">
            Elevate{" "}
            <span className="relative inline-block">
              Your Skills
              <svg aria-hidden="true" viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="absolute -bottom-2 left-0 h-3 w-full text-[#12b5d6]">
                <path d="M3 8C58 2 142 2 197 6" />
                <path d="M46 12c36-3 80-3 112-1" />
              </svg>
            </span>
            <br />
            with Hands-On
            <br />
            Workshops
            <Icon src={sparkles} className="ml-3 inline h-10 w-10" />
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-soft">Join our intense, focused workshops covering everything from advanced system architecture to AI engineering. Build alongside industry veterans.</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Button to="/workshops#list" arrow className="px-7">Explore Workshops</Button>
            <p className="inline-flex items-center gap-2 rounded-full bg-tile px-4 py-2 text-sm text-soft">
              <Clock size={15} className="shrink-0 text-brand" />
              {next ? `Next session: ${next.date}` : "New dates coming soon"}
            </p>
          </div>
          <ul className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {highlights.map(({ title, text, icon: Glyph }) => (
              <li key={title} className="rounded-3xl bg-tile p-3 sm:p-4">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand"><Glyph size={18} /></span>
                <p className="mt-3 text-sm font-bold leading-snug text-deep">{title}</p>
                <p className="mt-1 text-xs text-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rise relative mx-auto w-full max-w-xl [animation-delay:0.12s] [container-type:inline-size] lg:max-w-[min(36rem,calc((100svh-9rem)*1.044))]">
          <img src={photo.hero} alt="A smiling student holding a laptop and a notebook" width={778} height={745} className="h-auto w-full" />
          {artCards.map((card) => (
            <p key={card.text + card.at} className={cn("absolute flex flex-col whitespace-nowrap leading-tight max-sm:w-auto max-sm:rounded-md max-sm:bg-white max-sm:pr-1.5", card.at)}>
              <span className="text-[length:max(2.25cqw,10px)] font-bold text-deep">{card.title}</span>
              <span className="text-[length:max(1.8cqw,9px)] text-soft">{card.text}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function Reasons() {
  return (
    <Section className={whiteBand}>
      <Heading>
        Interactive Learning Built for Practice
        <Icon src={asterisk} className="ml-2 inline h-9 w-9" />
      </Heading>
      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {reasons.map((r, i) => {
          const [first, second, ...rest] = r.title.split(" ");
          const topArrow = i === 1;
          return (
            <li key={r.title}>
              <Reveal delay={i * 0.07} className="h-full">
                <article className="relative flex h-full min-h-80 flex-col rounded-3xl bg-tile p-8">
                  {topArrow && <Icon src={r.icon} className="mb-auto h-16 w-16 self-start" />}
                  <h3 className={cn("max-w-[15rem] text-[1.7rem] font-semibold leading-tight", topArrow && "mt-6")}>
                    {first} <span className="text-brand">{second}</span> {rest.join(" ")}
                  </h3>
                  <p className="mt-4 max-w-[17rem] text-[15px] leading-relaxed text-soft">{r.text}</p>
                  {!topArrow && <Icon src={r.icon} className="mt-auto h-[4.5rem] w-16 self-start pt-2" />}
                  <ArrowNotch to={r.to} label={r.title} top={topArrow} />
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function WorkshopCard({ workshop, photo }: { workshop: Workshop; photo: string }) {
  const status = statusOf(workshop);
  const link = signupLink(workshop);
  const details = [
    { icon: CalendarDays, text: workshop.date },
    { icon: Clock, text: workshop.time },
    { icon: MapPin, text: workshop.location },
    { icon: User, text: instructorName(workshop) },
    { icon: Users, text: workshop.capacity },
  ].filter((d) => d.text);
  const action = link ? "Register for" : status === "Registration Open" ? "Ask about registration for" : "Contact us about";

  return (
    <article className="relative flex h-full flex-col rounded-3xl bg-tile p-2.5">
      <img src={workshop.posterUrl || photo} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-2xl object-contain" />
      <h3 className="mt-3 px-2 text-base font-semibold leading-snug lg:min-h-[2.75rem]">{workshop.title}</h3>
      <p className="mx-2 mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-soft">{workshop.description}</p>
      {workshop.tag && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5 px-2" aria-label="Topics">
          {workshop.tag.split(",").map((tag) => (
            <li key={tag} className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-xs font-medium text-brand">{tag.trim()}</li>
          ))}
        </ul>
      )}
      <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 px-2 text-[13px] text-soft">
        {details.map(({ icon: Glyph, text }) => (
          <li key={text} className="flex items-center gap-1.5"><Glyph size={13} className="shrink-0 text-brand" />{text}</li>
        ))}
      </ul>
      {/* Keeps clear of the arrow cut into the corner. */}
      <div className="mt-auto flex min-h-16 items-end pb-2 pl-2 pr-16 pt-3">
        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", status === "Registration Open" ? "bg-brand text-white" : "bg-[#eef4ff] text-soft")}>{status}</span>
      </div>
      <ArrowNotch to={link ?? "/academy/contact"} label={`${action} ${workshop.title}`} small />
    </article>
  );
}

function Browse({ workshops, hasNext }: { workshops: Workshop[]; hasNext: boolean }) {
  const photo = usePhotos("workshopsImages");
  const photos = [photo.workshop1, photo.workshop2, photo.workshop3];
  return (
    <Section id="list" className={blueBand}>
      <Heading>
        {hasNext ? "Browse Upcoming Workshops" : "Browse Our Workshops"}
        <Icon src={sparkles} className="ml-2 inline h-9 w-9" />
      </Heading>
      <p className="mt-3 text-sm leading-relaxed text-soft">
        {hasNext ? "Find a session that suits you and book your seat." : "These sessions have finished. Contact us about the next one."}{" "}
        <Link to="/builds" className="font-semibold text-brand">See past sessions</Link>
      </p>
      {/* Three across like the reference; four across when that avoids a lone card on the last row. */}
      <ul className={cn("mt-8 grid gap-5 sm:grid-cols-2", workshops.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {workshops.map((workshop, i) => (
          <li key={workshop.id}>
            <Reveal delay={(i % 4) * 0.06} className="h-full">
              <WorkshopCard workshop={workshop} photo={photos[i % photos.length]} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* The academy home's review strip. */
function Reviews() {
  const testimonials = useTestimonials();

  return (
    <ReviewStrip reviews={testimonials.map((t) => ({ name: t.name, role: t.role, text: t.text, photo: t.image }))} className="bg-[#0a1a4a] py-16 md:py-20">
      <div className="relative mb-8 pt-6">
        <Heading className="text-white">What Our Students Say</Heading>
        <Icon src={arrowLoop} className="absolute left-[29rem] top-2 hidden h-16 w-28 md:block" />
      </div>
    </ReviewStrip>
  );
}

/* From md up the text sits on the artwork, sized to its width; phones show its right end with the text below. */
function Banner() {
  const photo = usePhotos("workshopsImages");
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="wrap">
        <Reveal className="relative [container-type:inline-size]">
          <img src={photo.banner} alt="A smiling student with a backpack holding books" width={1528} height={297} loading="lazy" className="h-44 w-full rounded-t-3xl object-cover object-right md:h-auto md:rounded-none" />
          <div className="relative -mt-5 rounded-b-3xl bg-[#1335b8] px-7 pb-10 pt-7 text-white md:absolute md:mt-0 md:bottom-0 md:left-[21%] md:right-[28%] md:top-[14%] md:flex md:flex-col md:justify-center md:bg-transparent md:p-0">
            <h2 className="font-display text-3xl font-bold leading-tight md:text-[length:max(2.6cqw,17px)]">Join Our Next Live Workshop</h2>
            <p className="mt-3 leading-relaxed text-white/85 md:mt-[0.9cqw] md:text-[length:max(1.4cqw,12px)]">Ready to level up your skills? Book your seat today.</p>
            <Link to="/academy/contact" className="mt-6 inline-flex items-center gap-2 self-start rounded-xl bg-white px-6 py-3 text-sm font-semibold text-royal md:hidden">
              Contact us
            </Link>
          </div>
          {/* Over the arrow tile drawn in the artwork. */}
          <Link to="/academy/contact" aria-label="Contact us to book a seat" className="absolute left-0 top-[14%] hidden h-[37%] w-[7.6%] rounded-2xl transition-colors hover:bg-white/20 md:block" />
        </Reveal>
      </div>
    </section>
  );
}

export default function Workshops() {
  const workshops = useWorkshops();
  const [now] = useState(() => Date.now());
  const ordered = upcomingFirst(workshops, now);
  const next = ordered.find((w) => startsAt(w) >= now);
  const open = ordered.some((w) => statusOf(w) === "Registration Open");
  useAcademyTheme();

  return (
    <>
      <Hero workshops={workshops} next={next} />
      <Reasons />
      <Browse workshops={ordered} hasNext={open} />
      <Reviews />
      <Banner />
    </>
  );
}
