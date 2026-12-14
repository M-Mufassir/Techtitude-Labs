import Reveal from "../components/Reveal";
import { Button, HighlightLast } from "../components/ui";
import { ArrowNotch, Banner, Icon, ReviewStrip, SectionHead, useAcademyTheme, type Review } from "../components/academy";
import avatarOne from "../assets/academy/student-1.webp";
import avatarTwo from "../assets/academy/student-2.webp";
import avatarThree from "../assets/academy/instructor.webp";
/* Small icon pictures in assets/academy/icons. */
import spiralIcon from "../assets/academy/icons/spiral.webp";
import globeIcon from "../assets/academy/icons/globe.webp";
import targetIcon from "../assets/academy/icons/target.webp";
import arrowLoop from "../assets/academy/icons/arrow-loop.webp";
import arrowWave from "../assets/academy/icons/arrow-wave.webp";
import arrowCurve from "../assets/academy/icons/arrow-curve.webp";
import asterisk from "../assets/academy/icons/asterisk.webp";
import sparkles from "../assets/academy/icons/sparkles.webp";
import { fileStructure, academyPillars, academyHero, coursesCareerSteps } from "../data/content";
import { useBlock, useReviews } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";

const gradeCount = fileStructure.length;
const moduleCount = fileStructure.reduce((total, grade) => total + grade.children.length, 0);

/* Placeholders for the layout. Replace with real student feedback before relying on this section.
   Add one line per review; the strip scrolls through however many there are. `photo` can be left out. */
const reviews: Review[] = [
  { name: "Student name", role: "Sample review", rating: 5, photo: avatarOne, text: "Sample review. A student's own words about the hands-on practicals will appear here." },
  { name: "Student name", role: "Sample review", rating: 5, photo: avatarTwo, text: "Sample review. A student's own words about the classes and mentors will appear here." },
  { name: "Student name", role: "Sample review", rating: 5, photo: avatarThree, text: "Sample review. A parent's or student's own words about their progress will appear here." },
];

const explore = [
  { title: "ICT courses from Grade 6 to O/L", to: "/courses", slot: "exploreCourses" as const, alt: "Students raising their hands in a classroom" },
  { title: "Workshops and masterclasses", to: "/workshops", slot: "exploreWorkshops" as const, alt: "Students eager to answer during a lesson" },
  { title: "Inside our class gallery", to: "/builds", slot: "exploreGallery" as const, alt: "An instructor teaching a full class at a TechTitude Labs workshop" },
];

/* From lg up the hero is one screen tall (between 44rem and 50rem, like heroHeight on the other academy pages), and both columns end on the same line. */
function Hero() {
  const photo = usePhotos("academyHomeImages");
  const hero = useBlock("academyHero", academyHero);
  const [modules] = useNumbers("academyNumbers", "homeTop");
  return (
    <section className="overflow-hidden pt-28 md:pt-32 lg:flex lg:h-[clamp(44rem,100svh,50rem)] lg:flex-col lg:pb-5 lg:pt-24">
      <div className="wrap grid items-end gap-10 lg:min-h-0 lg:flex-1 lg:grid-cols-[1.15fr_0.85fr] lg:grid-rows-[minmax(0,1fr)] lg:items-stretch lg:gap-6">
        <div className="rise lg:flex lg:min-h-0 lg:flex-col">
          <h1 className="font-display text-5xl font-bold leading-[1.1] tracking-tight sm:text-7xl lg:text-[length:clamp(2.75rem,min(8.6svh,5.6vw),5rem)]">
            {hero.titleLine1} <HighlightLast text={hero.titleHighlight} />
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-soft lg:mt-[min(2.4svh,1.5rem)]">{hero.subtitle}</p>
          <div className="relative mt-8 max-w-xl lg:mt-[min(3svh,2rem)]">
            <Button to="/courses">{hero.primaryCta}</Button>
            <Icon src={arrowLoop} className="absolute -top-4 right-6 hidden h-16 w-32 -scale-x-100 rotate-[18deg] sm:block" />
          </div>

          <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:mt-auto lg:h-[clamp(11rem,30svh,16rem)] lg:shrink-0 lg:grid-rows-[minmax(0,1fr)]">
            <div className="relative h-64 rounded-3xl bg-tile lg:h-full">
              <img src={photo.teacher} alt="" className="absolute bottom-0 left-0 h-[108%] w-[54%] rounded-bl-3xl object-contain object-left-bottom" />
              <div className="ml-[55%] flex h-full flex-col justify-between py-5 pr-4 lg:py-[min(2.2svh,1.25rem)]">
                <p className="text-xl font-semibold leading-snug lg:text-[length:clamp(1rem,2.6svh,1.25rem)]">Hands-on <span className="text-brand">Certified</span> Workshops</p>
                <p>
                  <span className="block text-4xl font-bold text-deep lg:text-[length:clamp(1.75rem,4.6svh,2.25rem)]">{modules.value || moduleCount}</span>
                  <span className="text-xs text-soft">{modules.label}</span>
                </p>
              </div>
            </div>
            <div className="relative flex h-64 flex-col justify-between gap-3 rounded-3xl bg-tile p-4 lg:h-full lg:min-h-0">
              <img src={photo.classroom} alt="A teacher helping a small group at their table" className="h-32 w-[68%] rounded-xl object-cover lg:h-auto lg:min-h-0 lg:flex-1" />
              <p className="max-w-[85%] text-xl font-semibold leading-snug lg:text-[length:clamp(1rem,2.6svh,1.25rem)]">A/L and O/L ICT practicals made clear</p>
              <Icon src={asterisk} className="absolute bottom-4 right-4 h-10 w-10" />
              <ArrowNotch to="/courses" label="See the courses" top />
            </div>
          </div>
        </div>

        <div className="rise mx-auto w-full max-w-md [animation-delay:0.12s] lg:relative lg:min-h-0 lg:max-w-none">
          <img src={photo.hero} alt="A smiling student holding a stack of books" width={784} height={1040} className="h-auto w-full lg:absolute lg:inset-0 lg:h-full lg:object-contain lg:object-bottom" />
        </div>
      </div>
    </section>
  );
}

function Path() {
  const steps = useBlock("coursesCareerSteps", coursesCareerSteps);
  const glyphs = [spiralIcon, globeIcon, targetIcon];

  return (
    // Blue band: the tiles turn white, and the corner cut-outs take the band colour.
    <section className="overflow-hidden bg-[#e1ecff] py-14 [--color-tile:#fff] [--notch:#e1ecff] md:py-20">
      <div className="wrap">
        <SectionHead
          title={<>A <span className="hl">Clearer Way</span> from Theory to Career</>}
          lead="One structured track: build the theory, prove it in your A/L and O/L practicals, then step into real software work."
          doodle={<Icon src={arrowWave} className="absolute bottom-0 left-[42%] hidden h-16 w-28 lg:block" />}
        />
        <ol className="grid gap-5 lg:grid-cols-3">
          {steps.slice(0, 3).map((step, i) => {
            const glyph = glyphs[i];
            const [first, second, ...rest] = step.title.split(" ");
            const topArrow = i === 1;
            return (
              <li key={step.step}>
                <Reveal delay={i * 0.07} className="h-full">
                  <article className="relative flex h-full min-h-80 flex-col rounded-3xl bg-tile p-8">
                    {topArrow && <Icon src={glyph} className="mb-auto h-16 w-16 self-start" />}
                    <h3 className={cn("max-w-[15rem] text-[1.7rem] font-semibold leading-tight", topArrow && "mt-6")}>
                      {first} <span className="text-brand">{second}</span> {rest.join(" ")}
                    </h3>
                    <p className="mt-4 max-w-[17rem] text-[15px] leading-relaxed text-soft">{step.desc}</p>
                    {!topArrow && <Icon src={glyph} className="mt-auto h-[4.5rem] w-16 self-start pt-2" />}
                    <ArrowNotch to="/courses" label={`${step.title}: see the courses`} top={topArrow} />
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* The artwork has three blank tiles; the counts sit on them from md up, and below it on phones. */
function WhyUs() {
  const photo = usePhotos("academyHomeImages");
  const pillars = useBlock("academyPillars", academyPillars);
  const [grades, modules, disciplines] = useNumbers("academyNumbers", "homeWhy");
  const counts = [
    { value: grades.value || gradeCount, label: grades.label, place: "md:left-[45%] md:top-[12.7%] md:h-[27.3%] md:w-[20.2%]" },
    { value: modules.value || moduleCount, label: modules.label, place: "md:left-[56.3%] md:top-[42.2%] md:h-[27.6%] md:w-[20%]" },
    { value: disciplines.value || pillars.length, label: disciplines.label, place: "md:left-[65.5%] md:top-[72.4%] md:h-[26.8%] md:w-[20%]" },
  ];

  return (
    <section className="overflow-hidden bg-white py-14 md:py-20">
      <div className="wrap">
        <SectionHead
          className="z-10 mb-6 md:mb-8"
          title={<>Why <span className="hl">Choose Our</span> Academy? <Icon src={sparkles} className="inline h-11 w-11" /></>}
          lead={`Practical, project-based classes across ${pillars.map((p) => p.title).join(", ")}.`}
        />
        <Reveal className="relative grid grid-cols-3 gap-3 md:-mt-[4%] md:block">
          <img src={photo.mosaic} alt="A smiling student with glasses holding books and a globe" width={1198} height={790} loading="lazy" className="col-span-3 h-auto w-full" />
          <dl className="contents">
            {counts.map((c) => (
              <div key={c.place} className={cn("flex flex-col-reverse items-center justify-center gap-1 rounded-3xl bg-brand p-3 text-center text-white md:absolute md:rounded-none md:bg-transparent md:[text-shadow:0_1px_8px_rgb(0_20_90/0.55)]", c.place)}>
                <dt className="max-w-[8rem] text-xs font-medium leading-snug sm:text-sm">{c.label}</dt>
                <dd className="font-display text-4xl font-bold lg:text-6xl">{c.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function Reviews() {
  const added = useReviews("academy");
  return (
    <ReviewStrip reviews={added.length ? added : reviews} className="bg-[#0a1a4a] py-16 md:py-20">
      <SectionHead
        className="text-white [--color-soft:#c5cdec]"
        title={<>What Our <span className="hl">Lovely Students</span> Say</>}
        lead={added.length ? "What our students and parents tell us about learning with us." : "These are sample reviews that show the layout. Real feedback from our students will take their place."}
        doodle={<Icon src={arrowCurve} className="absolute -bottom-6 right-0 hidden h-16 w-20 rotate-[70deg] lg:block" />}
      />
    </ReviewStrip>
  );
}

function Explore() {
  const photo = usePhotos("academyHomeImages");
  return (
    <section className="bg-[#e1ecff] py-14 [--color-tile:#fff] [--notch:#e1ecff] md:py-20">
      <div className="wrap">
        <SectionHead
          title={<>Explore <span className="hl">What You</span> Can Learn</>}
          lead="Courses, live workshops and a look at our classes. Pick where you would like to start."
          doodle={<Icon src={asterisk} className="absolute left-[42%] top-2 hidden h-12 w-12 lg:block" />}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {explore.map((item, i) => (
            <li key={item.to}>
              <Reveal delay={i * 0.07} className="h-full">
                <article className="relative h-full rounded-3xl bg-tile p-3 pb-6">
                  <img src={photo[item.slot]} alt={item.alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                  <h3 className="mt-5 min-h-14 pl-2 pr-[5.5rem] text-xl font-semibold leading-snug">{item.title}</h3>
                  <ArrowNotch to={item.to} label={item.title} />
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function AcademyHome() {
  useAcademyTheme();

  return (
    <>
      <Hero />
      <Path />
      <WhyUs />
      <Reviews />
      <Explore />
      <Banner className="bg-white py-14 md:py-20" />
    </>
  );
}
