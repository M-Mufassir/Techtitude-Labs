/* Layout follows src/Reference/Gallery.jpeg. */
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Calendar, ChevronLeft, ChevronRight, GraduationCap, MapPin, Monitor, User, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { ArrowNotch, Banner, Icon, useAcademyTheme, heroHeight, whiteBand, blueBand, navyBand } from "../components/academy";
import { workshopSessionImages, workshopPosters } from "../assets/images";
import sparkles from "../assets/academy/icons/sparkles.webp";
import asterisk from "../assets/academy/icons/asterisk.webp";
import arrowLoop from "../assets/academy/icons/arrow-loop.webp";
import { studentBuilds, workshopGallerySessions } from "../data/content";
import { orBuiltin, useBlock } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";

// Sessions come from the dashboard (Class Gallery); the first one falls back to the built-in photos.
function useGallerySessions() {
  const saved = useBlock("workshopGallery", workshopGallerySessions);
  return saved.map((s, i) => {
    const builtin = i === 0 && !s.photos?.length;
    return {
      ...s,
      builtin,
      photos: orBuiltin(s.photos, i === 0 ? Object.values(workshopSessionImages) : []),
      poster: orBuiltin(s.poster, i === 0 ? workshopPosters["ws-poster-1"] : ""),
    };
  });
}

type Session = ReturnType<typeof useGallerySessions>[number];

interface Moment {
  image: string;
  group: "Workshop sessions" | "Student projects";
  chip: string;
  title: string;
  text: string;
  /* Keeps the top of a portrait poster in view. */
  top?: boolean;
}

/* What each built-in photo shows, in the order of workshopSessionImages. */
const builtinCaptions = [
  { title: "Workshop in Session", text: "Number Systems & Logic Gates, taught to a full hall." },
  { title: "Workshop Bookmarks", text: "Bookmarks prepared for our workshop students." },
  { title: "Why Learn With Us", text: "Our TechTitude Labs banner at the venue." },
  { title: "Workshop Poster", text: "Contents, date and venue of the session.", top: true },
];

function momentsFrom(sessions: Session[], buildPhotos: Record<string, string>): Moment[] {
  const photos: Moment[] = sessions.flatMap((s) =>
    s.photos.map((image, p) => ({
      image,
      group: "Workshop sessions" as const,
      chip: "Workshop",
      title: (s.builtin && builtinCaptions[p]?.title) || s.title,
      text: (s.builtin && builtinCaptions[p]?.text) || `${s.date} · ${s.location}`,
      top: s.builtin && builtinCaptions[p]?.top,
    })),
  );
  const builds: Moment[] = studentBuilds.map((b) => ({
    image: buildPhotos[b.imageKey],
    group: "Student projects",
    chip: b.category,
    title: b.title,
    text: b.desc,
  }));
  return [...photos, ...builds];
}

const filters = ["All", "Workshop sessions", "Student projects"];

const facts: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Hands-On", text: "Lab practicals", icon: Monitor },
  { title: "O/L ICT", text: "Grade 10 & 11", icon: GraduationCap },
  { title: "Certificate", text: "On completion", icon: Award },
  { title: "In Person", text: "Thihariya", icon: MapPin },
];

function Lightbox({ images, start, onClose }: { images: string[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % images.length);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % images.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [images.length, onClose]);

  const control = "absolute grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/25";
  return (
    <motion.div role="dialog" aria-modal="true" aria-label="Photo viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-night/95 p-4 text-white">
      <img src={images[index]} alt={`Photo ${index + 1} of ${images.length}`} onClick={(e) => e.stopPropagation()} className="max-h-[80vh] max-w-full rounded-2xl object-contain" />
      <p className="text-sm text-mist">{index + 1} / {images.length}</p>
      <button type="button" autoFocus aria-label="Close" onClick={onClose} className={cn(control, "right-4 top-4")}><X size={20} /></button>
      <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className={cn(control, "bottom-4 left-4 md:bottom-auto md:left-8 md:top-1/2")}><ChevronLeft size={22} /></button>
      <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className={cn(control, "bottom-4 right-4 md:bottom-auto md:right-8 md:top-1/2")}><ChevronRight size={22} /></button>
    </motion.div>
  );
}

function Heading({ className, children }: { className?: string; children: ReactNode }) {
  return <h2 className={cn("font-display text-3xl font-bold leading-tight tracking-tight text-deep sm:text-[2.5rem]", className)}>{children}</h2>;
}

/* Positions match the blank cards drawn into the hero artwork. */
const heroCards = [
  { title: "Hands-On", text: "Practicals", box: "left-[2.5%] top-[18.6%] h-[15.4%] w-[22.4%]" },
  { title: "O/L ICT", text: "Grade 10 & 11", box: "left-[73.3%] top-[28%] h-[15.2%] w-[25.6%]" },
  { title: "Live Labs", text: "Learn by doing", box: "left-[1.9%] top-[66%] h-[15.2%] w-[24.6%]" },
];

function Hero() {
  const photo = usePhotos("galleryImages");
  return (
    <section className={cn("overflow-hidden pt-28 md:pt-32", heroHeight)}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <div className="rise">
          <h1 className="font-display text-[2rem] font-bold leading-[1.16] tracking-tight text-deep sm:text-[3.4rem]">
            Explore Our
            <br />
            <span className="relative inline-block">
              Classroom Moments
              <svg aria-hidden="true" viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="absolute -bottom-2 left-0 h-3 w-full text-[#12b5d6]">
                <path d="M3 8C58 2 142 2 197 6" />
              </svg>
            </span>
            <br />
            &amp; Student Projects
            <Icon src={sparkles} className="ml-3 inline h-9 w-9" />
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-soft">Real moments from every session — students learning, building, and growing together.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/academy/contact" arrow className="px-7">Join a Class</Button>
            <Button to="/builds#moments" variant="outline" className="px-7">View the Gallery</Button>
          </div>
        </div>

        <div className="rise @container relative mx-auto w-full max-w-[30rem] [animation-delay:0.12s]">
          <img src={photo.hero} alt="A smiling schoolgirl holding books and a robot model" width={836} height={807} className="h-auto w-full" />
          {heroCards.map((c) => (
            <p key={c.title} className={cn("absolute flex flex-col items-center justify-center text-center leading-tight", c.box)}>
              <span className="text-[4.2cqw] font-bold text-deep">{c.title}</span>
              <span className="text-[max(10px,2.7cqw)] text-soft">{c.text}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function MomentCard({ moment, onOpen }: { moment: Moment; onOpen: () => void }) {
  return (
    <article className="relative flex h-full flex-col rounded-3xl bg-tile p-2.5">
      {/* Mouse shortcut; keyboard users open the photo with the arrow button. */}
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onOpen} className="group block overflow-hidden rounded-2xl">
        <img src={moment.image} alt="" loading="lazy" className={cn("aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105", moment.top && "object-top")} />
      </button>
      <p className="mx-2 mt-3 self-start rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-brand">{moment.chip}</p>
      <h3 className="mt-2 px-2 text-base font-semibold leading-snug">{moment.title}</h3>
      <div className="mt-1 flex min-h-14 items-start pb-2 pl-2 pr-16">
        <p className="line-clamp-2 text-[13px] leading-relaxed text-soft">{moment.text}</p>
      </div>
      <ArrowNotch onClick={onOpen} label={`View ${moment.title}`} small />
    </article>
  );
}

function SessionDetails({ session: s, onView }: { session: Session; onView: (images: string[]) => void }) {
  const details = [
    { icon: Calendar, text: s.date },
    { icon: MapPin, text: s.location },
    { icon: User, text: s.instructor },
  ].filter((d) => d.text);
  return (
    <article className="h-full rounded-3xl bg-tile p-6 sm:p-8">
      {s.tag && <p className="inline-block rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-medium text-brand">{s.tag}</p>}
      <h3 className="mt-3 text-2xl font-semibold leading-snug">Workshop on {s.title}</h3>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-soft">{s.description}</p>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft">
        {details.map(({ icon: Glyph, text }) => (
          <li key={text} className="flex items-center gap-2"><Glyph size={15} className="shrink-0 text-brand" />{text}</li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        {s.photos.length > 0 && <Button onClick={() => onView(s.photos)} arrow>View Session Photos</Button>}
        {s.poster && <Button onClick={() => onView([s.poster])} variant="outline">View poster</Button>}
      </div>
    </article>
  );
}

export default function Builds() {
  const sessions = useGallerySessions();
  const photo = usePhotos("galleryImages");
  const [filter, setFilter] = useState(filters[0]);
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const moments = momentsFrom(sessions, photo).filter((m) => filter === "All" || m.group === filter);
  const images = moments.map((m) => m.image);
  useAcademyTheme();

  return (
    <>
      <Hero />

      <section id="moments" className={cn("scroll-mt-24", whiteBand)}>
        <div className="wrap">
          <h2 className="sr-only">Gallery</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter the gallery">
            {filters.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("rounded-xl px-4 py-2 text-sm font-medium transition-colors", filter === f ? "bg-brand text-white" : "bg-tile text-soft hover:text-brand")}>
                {f}
              </button>
            ))}
          </div>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {moments.map((moment, i) => (
              <li key={moment.image}>
                <Reveal delay={(i % 3) * 0.06} className="h-full">
                  <MomentCard moment={moment} onOpen={() => setLightbox({ images, index: i })} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={blueBand}>
        <div className="wrap">
          <Heading>
            About the Session
            <Icon src={asterisk} className="ml-2 inline h-9 w-9" />
          </Heading>
          <ul className="mt-8 grid gap-5">
            {sessions.map((s) => (
              <li key={s.id || s.title}>
                <SessionDetails session={s} onView={(list) => setLightbox({ images: list, index: 0 })} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={navyBand}>
        <div className="wrap grid items-center gap-8 lg:grid-cols-[18rem_1fr]">
          <div className="relative">
            <Heading className="text-white">Inside Our Class Life</Heading>
            <Icon src={arrowLoop} className="absolute -bottom-12 left-24 hidden h-12 w-24 lg:block" />
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {facts.map(({ title, text, icon: Glyph }, i) => (
              <li key={title} className={cn("rounded-2xl p-4", i % 2 ? "bg-[#22c8ee] text-night" : "bg-brand text-white")}>
                <p className="flex items-center gap-2 text-lg font-bold leading-tight"><Glyph size={18} className="shrink-0" />{title}</p>
                <p className="mt-1 text-xs">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AnimatePresence>
        {lightbox && <Lightbox images={lightbox.images} start={lightbox.index} onClose={() => setLightbox(null)} />}
      </AnimatePresence>

      <Banner title="Be in the next photo." lead="Join our upcoming batches." className="bg-white py-14 md:py-20" />
    </>
  );
}
