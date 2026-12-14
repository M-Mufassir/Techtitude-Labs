/* Layout follows src/Reference/course.jpeg. */
import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Accordion from "../components/Accordion";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { ArrowNotch, Icon, ReviewStrip, SectionHead, useAcademyTheme, heroHeight } from "../components/academy";
import { studentBuildImages, workshopSessionImages } from "../assets/images";
/* Cut from src/Reference/R-5.jpeg; its two cards are left blank for the text below. */
import spiralIcon from "../assets/academy/icons/spiral.webp";
import globeIcon from "../assets/academy/icons/globe.webp";
import targetIcon from "../assets/academy/icons/target.webp";
import sparkles from "../assets/academy/icons/sparkles.webp";
import asterisk from "../assets/academy/icons/asterisk.webp";
import arrowLoop from "../assets/academy/icons/arrow-loop.webp";
import {
  fileStructure,
  coursesEcosystemCards as defaultEcosystemCards,
} from "../data/content";
import { useBlock, useFaqs, useTestimonials, useWorkshops, type Workshop } from "../lib/api";
import { statusOf, upcomingFirst } from "../lib/workshops";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";

/* The page alternates white and light blue bands around the dark navy reviews. Each band sets its tile colour, its corner cut-out colour and, on blue, a darker small title line. */
const blueBand = "bg-[#e1ecff] py-14 md:py-20 [--color-tile:#fff] [--notch:#e1ecff] [--eyebrow:#08647f]";
const whiteBand = "bg-white py-14 md:py-20 [--color-tile:#eef4ff] [--notch:#fff]";

const cardIcons = [spiralIcon, globeIcon, sparkles, targetIcon];
const moduleCount = fileStructure.reduce((total, grade) => total + grade.children.length, 0);

/* "6.1_Intro_to_Computers.md" reads as "6.1 Intro to Computers". */
const readable = (name: string) => name.replace(/\.md$/, "").replaceAll("_", " ");

/* Small coloured line above a title, as in the reference. */
function Title({ eyebrow, children, className }: { eyebrow: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-sm font-medium text-[color:var(--eyebrow,#0a7ea1)]">{eyebrow}</p>
      <h2 className="mt-1 font-display text-3xl font-bold leading-tight tracking-tight text-deep sm:text-[2.1rem]">{children}</h2>
    </div>
  );
}

/* Short names for the hero chips; a course added in the dashboard shows its own tag. */
const chipNames: Record<string, string> = {
  "Grade 10 & 11 ICT": "O/L ICT",
  "Engineering Foundation": "Web Engineering",
  "Future Tech": "AI & ML",
  "Advanced Level ICT": "A/L ICT",
};

function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("scroll-mt-24 pt-14 md:pt-20", className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

function Hero({ tags, picked, onPick }: { tags: string[]; picked: string | null; onPick: (tag: string | null) => void }) {
  const photo = usePhotos("coursesImages");
  const [counter] = useNumbers("academyNumbers", "coursesTop");

  return (
    <section className={cn("overflow-hidden pt-28 md:pt-32", heroHeight)}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="rise">
          <svg aria-hidden="true" viewBox="0 0 150 30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="mb-1 h-6 w-32 text-[#12b5d6]">
            <path d="M4 26C36 8 92 2 140 14" />
            <path d="M82 4c20-2 42 2 56 9" />
          </svg>
          <h1 className="font-display text-[2.35rem] font-bold leading-[1.12] tracking-tight text-deep sm:text-6xl">
            Master ICT Skills,
            <br />
            Keep Learning
            <br />
            on Track
            <Icon src={sparkles} className="ml-3 inline h-10 w-10" />
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-soft">Discover practical courses designed to strengthen your ICT results and build your career in tech. Choose from hands-on programmes tailored for your future.</p>
          <ul className="mt-6 flex max-w-xl flex-wrap gap-2" aria-label="Filter the courses below">
            {[null, ...tags].map((tag) => (
              <li key={tag ?? "all"}>
                <button
                  type="button"
                  aria-pressed={picked === tag}
                  onClick={() => onPick(tag)}
                  className={cn("min-h-9 rounded-xl border px-4 py-1.5 text-sm transition-colors", picked === tag ? "border-brand bg-brand text-white" : "border-line bg-white text-soft hover:border-brand hover:text-brand")}
                >
                  {tag === null ? "All Courses" : (chipNames[tag] ?? tag)}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Button to="/academy/contact" className="px-7">Start Learning</Button>
            <Link to="/courses#categories" className="py-2 font-semibold text-brand">View Courses</Link>
          </div>
        </div>

        {/* Text sizes and positions are relative to the artwork's width, so they stay on its cards. */}
        <div className="rise relative mx-auto w-full max-w-xl [animation-delay:0.12s] [container-type:inline-size] lg:max-w-[min(36rem,calc((100svh-9rem)*1.077))]">
          <img src={photo.hero} alt="A smiling student with a backpack holding books" width={766} height={711} className="h-auto w-full" />
          <p className="absolute left-[11.8%] top-[27.8%] flex h-[12.4%] w-[21%] flex-col justify-center whitespace-nowrap leading-tight max-sm:w-auto max-sm:rounded-md max-sm:bg-white max-sm:pr-1.5">
            <span className="text-[length:max(2.2cqw,10px)] font-bold text-deep">Certified Training</span>
            <span className="text-[length:max(1.65cqw,9px)] text-soft">Bootcamps &amp; workshops</span>
          </p>
          <p className="absolute left-[66.3%] top-[73.2%] flex w-[31%] flex-col leading-tight">
            <span className="text-[length:max(2.4cqw,10px)] font-bold text-deep">{counter.value}</span>
            <span className="text-[length:max(1.9cqw,9px)] text-soft">{counter.label}</span>
          </p>
          {/* Over the arrow tile drawn in the artwork. */}
          <Link to="/builds" aria-label="See our class gallery" className="absolute left-[89%] top-[84.5%] h-[9%] w-[7.5%] rounded-lg transition-colors hover:bg-white/20" />
        </div>
      </div>
    </section>
  );
}

function Categories({ cards, picked }: { cards: typeof defaultEcosystemCards; picked: string | null }) {
  const shown = cards.filter((c) => picked === null || c.tag === picked);

  return (
    <Section id="categories" className={whiteBand}>
      <div className="relative">
        <Title eyebrow="An Easier Way to Learn">Explore Our Courses</Title>
        <Icon src={arrowLoop} className="absolute -top-2 left-[23rem] hidden h-16 w-28 sm:block" />
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((card) => {
          const i = cards.indexOf(card);
          const topArrow = i % 2 === 1;
          const [first, second, ...rest] = card.title.split(" ");
          return (
            <li key={card.title}>
              <Reveal delay={(i % 4) * 0.07} className="h-full">
                <article className={cn("relative flex h-full min-h-80 flex-col rounded-3xl p-7", topArrow ? "bg-[#e3f6fb]" : "bg-tile")}>
                  {topArrow && <Icon src={cardIcons[i % cardIcons.length]} className="mb-auto h-16 w-16 self-start" />}
                  <p className={cn("text-xs font-semibold text-soft", topArrow && "mt-6")}>{card.tag}</p>
                  <h3 className="mt-2 text-2xl font-semibold leading-tight">
                    {first} <span className="text-brand">{second}</span> {rest.join(" ")}
                  </h3>
                  <p className={cn("mt-4 text-[15px] leading-relaxed text-soft", !topArrow && "mb-6")}>{card.desc}</p>
                  {!topArrow && <Icon src={cardIcons[i % cardIcons.length]} className="mt-auto h-16 w-16 self-start" />}
                  <ArrowNotch to="/academy/contact" label={`Enroll: ${card.title}`} top={topArrow} />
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
  const instructor = workshop.instructor.replace(/^Instructor\s*-\s*/i, "");

  return (
    <article className="relative flex h-full flex-col rounded-3xl bg-tile p-3 pb-6">
      <div className="relative">
        <img src={workshop.posterUrl || photo} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-2xl object-contain" />
        {!workshop.posterUrl && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-deep">{workshop.tag}</span>}
      </div>
      <div className="flex flex-1 flex-col px-2 pt-5">
        <h3 className="text-xl font-semibold leading-snug">{workshop.title}</h3>
        <p className="mt-3 self-start rounded-lg bg-paper px-2.5 py-1 text-xs text-soft">{[workshop.date, workshop.location, workshop.capacity].filter(Boolean).join(" • ") || "Date to be announced"}</p>
        <p className="mt-3 text-sm font-semibold text-brand">{statusOf(workshop)}</p>
        <div className="mt-auto flex items-center gap-3 pr-20 pt-5">
          {instructor && <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-sm font-bold text-brand">{instructor.charAt(0)}</span>}
          <span className="flex-1 text-sm text-soft">{instructor}</span>
        </div>
      </div>
      <ArrowNotch to="/workshops" label={`Details: ${workshop.title}`} />
    </article>
  );
}

function FeaturedWorkshops({ courseCount }: { courseCount: number }) {
  const photo = usePhotos("coursesImages");
  const workshopPhotos = [photo.workshop1, photo.workshop2, photo.workshop3];
  const workshops = useWorkshops();
  const [now] = useState(() => Date.now());
  const featured = upcomingFirst(workshops, now).slice(0, 3);
  const [tracks, grades, modules] = useNumbers("academyNumbers", "coursesStats");
  const stats = [
    { value: tracks.value || courseCount, label: tracks.label },
    { value: grades.value || fileStructure.length, label: grades.label },
    { value: modules.value || moduleCount, label: modules.label },
  ];

  return (
    <Section className={blueBand}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <Title eyebrow="Featured Workshops">
          Our Practical Workshops
          <Icon src={asterisk} className="ml-2 inline h-9 w-9" />
        </Title>
        <p className="max-w-md text-sm leading-relaxed text-soft">Hands-on practicals for O/L ICT students, from number systems and logic gates to HTML and programming fundamentals.</p>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((workshop, i) => (
          <li key={workshop.id}>
            <Reveal delay={i * 0.06} className="h-full">
              <WorkshopCard workshop={workshop} photo={workshopPhotos[i % workshopPhotos.length]} />
            </Reveal>
          </li>
        ))}
      </ul>
      <dl className="mt-6 grid divide-line rounded-2xl bg-tile py-4 sm:grid-cols-3 sm:divide-x">
        {stats.map((s, i) => (
          <div key={i} className="flex flex-row-reverse items-baseline justify-center gap-2 py-1">
            <dt className="text-sm text-soft">{s.label}</dt>
            <dd className="text-2xl font-bold text-royal">{s.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

/* The academy home's review strip. */
function StudentSuccess() {
  const testimonials = useTestimonials();

  return (
    <ReviewStrip reviews={testimonials.map((t) => ({ name: t.name, role: t.role, text: t.text, photo: t.image }))} className="bg-[#0a1a4a] py-16 md:py-20">
      <SectionHead
        className="text-white [--color-soft:#c5cdec]"
        title={<>What Our <span className="hl">Students</span> Say</>}
        lead="Glimpses into the experiences and success stories of our community."
      />
    </ReviewStrip>
  );
}

/* Photos uploaded in the dashboard (first three) replace the built-in ones. */
function Resources() {
  const gallery = useBlock<{ image?: string }[]>("courseGallery", []);
  const resources = [
    { title: "The syllabus from Grade 6 to O/L", to: "/courses#syllabus", image: "/uploads/1797266603357-fcdd8cc3e895.webp" },
    { title: "Inside our class gallery", to: "/builds", image: workshopSessionImages["workshop-4"] },
    { title: "Projects built by our students", to: "/student-showcase", image: studentBuildImages["cafe-website"] },
  ];

  return (
    <Section className={whiteBand}>
      <div className="grid items-center gap-8 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Title eyebrow="Useful Content for Your Journey">Useful Insights &amp; Learning Resources</Title>
        <ul className="grid gap-4 sm:grid-cols-3">
          {resources.map((r, i) => (
            <li key={r.to}>
              <Reveal delay={i * 0.06} className="h-full">
                <article className="relative h-full rounded-3xl bg-tile p-3 pb-6">
                  <img src={gallery[i]?.image || r.image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                  <h3 className="mt-5 min-h-14 pl-2 pr-[5.5rem] text-base font-semibold leading-snug">{r.title}</h3>
                  <ArrowNotch to={r.to} label={r.title} />
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* Grades on one side, the picked grade's modules beside them, so nothing expands or shifts. */
function Syllabus() {
  const [open, setOpen] = useState(0);
  const grades = fileStructure.map((grade) => {
    const [, number, ...topic] = grade.name.split("_");
    return { number, topic: topic.join(" "), modules: grade.children.map((m) => readable(m.name).split(" ")) };
  });
  const shown = grades[open];

  return (
    <Section id="syllabus" className={blueBand}>
      <Title eyebrow="Structured from Grade 6 to O/L">Syllabus by Grade</Title>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-soft">Comprehensive syllabus mapped from Grade 6 to O/L structured logically. Pick a grade to see its modules.</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1" aria-label="Grades">
          {grades.map((grade, i) => (
            <li key={grade.number}>
              <button
                type="button"
                aria-pressed={open === i}
                aria-controls="syllabus-modules"
                onClick={() => setOpen(i)}
                className={cn("flex h-full w-full items-center rounded-2xl px-4 py-3 text-left transition-colors", open === i ? "bg-brand text-white" : "bg-tile text-deep hover:bg-line")}
              >
                <span className="min-w-0">
                  <span className="block font-bold">Grade {grade.number}</span>
                  <span className={cn("block text-xs leading-snug", open === i ? "text-white/85" : "text-soft")}>{grade.topic}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div id="syllabus-modules" aria-live="polite" className="rounded-3xl bg-tile p-5 sm:p-8">
          <p className="text-xs font-semibold text-brand">Grade {shown.number} • {shown.modules.length} modules</p>
          <h3 className="mt-1 text-2xl font-bold text-deep">{shown.topic}</h3>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2">
            {shown.modules.map(([code, ...name]) => (
              <li key={code} className="flex items-center gap-3 rounded-2xl bg-[#eef4ff] p-4">
                <span className="text-sm font-bold text-brand">{code}</span>
                <span className="text-sm leading-snug text-deep">{name.join(" ")}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}

/* The artwork (from src/Reference/R-6.jpeg) has no text. From md up the text sits on it, sized to its width; phones show its left end with the text below. */
function Banner() {
  const photo = usePhotos("coursesImages");
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="wrap">
        <Reveal className="relative [container-type:inline-size]">
          <img src={photo.banner} alt="A smiling student with a backpack holding books" width={1526} height={296} loading="lazy" className="h-44 w-full rounded-t-3xl object-cover object-left md:h-auto md:rounded-none" />
          <div className="relative -mt-5 rounded-b-3xl bg-[#1f3daf] px-7 pb-10 pt-7 text-white md:absolute md:mt-0 md:bottom-0 md:left-[29%] md:right-[20%] md:top-[14%] md:flex md:flex-col md:justify-center md:bg-transparent md:p-0">
            <p className="font-medium text-[#3fd0ee] md:text-[length:max(1.45cqw,12px)]">Get in Touch</p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight md:mt-[0.5cqw] md:text-[length:max(2.45cqw,17px)]">Join our community of young innovators</h2>
            <p className="mt-3 leading-relaxed text-white/85 md:mt-[0.7cqw] md:text-[length:max(1.3cqw,12px)]">Secure your seat in our upcoming batches.</p>
            <Link to="/academy/contact" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-royal md:hidden">
              Contact us
            </Link>
          </div>
          {/* Over the arrow tile drawn in the artwork. */}
          <Link to="/academy/contact" aria-label="Contact us about enrolling" className="absolute left-[92.3%] top-[14%] hidden h-[37%] w-[7.5%] rounded-2xl transition-colors hover:bg-white/20 md:block" />
        </Reveal>
      </div>
    </section>
  );
}

export default function Courses() {
  const cards = useBlock("coursesEcosystem", defaultEcosystemCards);
  const faqs = useFaqs();
  const [picked, setPicked] = useState<string | null>(null);
  useAcademyTheme();

  return (
    <>
      <Hero tags={cards.map((c) => c.tag)} picked={picked} onPick={setPicked} />
      <Categories cards={cards} picked={picked} />
      <FeaturedWorkshops courseCount={cards.length} />
      <StudentSuccess />
      <Resources />
      <Syllabus />
      {faqs.length > 0 && (
        /* Pale cyan, so it differs from the blue syllabus above and the white banner below. */
        <Section className="bg-[#e3f6fb] py-14 md:py-20 [--color-tile:#fff] [--eyebrow:#08647f]">
          <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <Title eyebrow="Good to know">Questions?</Title>
            <Accordion items={faqs} />
          </div>
        </Section>
      )}
      <Banner />
    </>
  );
}
