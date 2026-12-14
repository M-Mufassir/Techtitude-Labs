import { useState } from "react";
import Reveal from "../components/Reveal";
import { Button, Chip, CtaBand, Section } from "../components/ui";
import { Icon } from "../lib/icons";
import { studentBuilds, studentShowcaseFilters, studentShowcaseProjects as defaultProjects } from "../data/content";
import sparkles from "../assets/academy/icons/sparkles.webp";
import { styled, useBlock } from "../lib/api";
import { Icon as Art, useAcademyTheme, heroHeight } from "../components/academy";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";

/* The kinds of work students have built so far. */
const areas = [
  { title: "Practicals", text: "O/L and A/L ICT", icon: "BookOpen" },
  { title: "AI & embedded", text: "Arduino and OpenCV", icon: "Cpu" },
  { title: "Web development", text: "HTML websites", icon: "Code2" },
];

function Hero() {
  const photo = usePhotos("galleryImages");
  return (
    <section className={cn("overflow-hidden pt-28 md:pt-32", heroHeight)}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <div className="rise">
          <p className="mb-5 inline-flex rounded-full bg-tile px-4 py-1.5 text-sm font-medium text-soft">Innovation Lab</p>
          <h1 className="font-display text-[2.75rem] font-bold leading-[1.08] tracking-tight text-deep sm:text-7xl">
            Proof of <span className="hl">Work.</span>
            <Art src={sparkles} className="ml-3 inline h-10 w-10" />
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-soft">Explore the production-ready applications, AI pipelines, and systems engineered by our students in the Academy.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/student-showcase#projects" arrow className="px-7">Explore Projects</Button>
            <Button to="/academy/contact" variant="outline" className="px-7">Join a Class</Button>
          </div>
          <ul className="mt-8 grid max-w-md grid-cols-3 gap-3">
            {areas.map((a) => (
              <li key={a.title} className="rounded-3xl bg-tile p-3 sm:p-4">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand"><Icon name={a.icon} size={18} /></span>
                <p className="mt-3 text-sm font-bold leading-snug text-deep">{a.title}</p>
                <p className="mt-1 text-xs text-soft">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <ul className="rise grid grid-cols-2 items-start gap-4 [animation-delay:0.12s]" aria-label="Recent student builds">
          {studentBuilds.map((b, i) => (
            <li key={b.id} className={cn("rounded-3xl bg-tile p-2.5", i % 2 === 1 && "mt-12")}>
              <img src={photo[b.imageKey as keyof typeof photo]} alt={b.title} className="aspect-[4/5] w-full rounded-2xl object-cover object-top" />
              <div className="px-2 py-3">
                <p className="font-bold text-deep">{b.title}</p>
                <p className="mt-0.5 text-sm text-soft">{b.student} · {b.category}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function StudentShowcase() {
  useAcademyTheme();
  const [filter, setFilter] = useState("All");
  const projects = styled(useBlock<(Partial<(typeof defaultProjects)[number]> & { image?: string })[]>("studentShowcase", defaultProjects), defaultProjects);
  // "AI" should also match categories such as "AI & Embedded System Model".
  const visible = projects.filter((p) => filter === "All" || p.category.split(/\W+/).includes(filter));

  return (
    <>
      <Hero />
      <Section tone="tint" id="projects">
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {studentShowcaseFilters.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("rounded-xl border px-5 py-2.5 font-semibold transition", filter === f ? "border-brand bg-brand text-white" : "border-line bg-white text-soft hover:border-brand hover:text-brand")}>
              {f}
            </button>
          ))}
        </div>
        {visible.length === 0 && <p className="text-lg text-soft">No projects in this category yet.</p>}
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.title}>
              <Reveal className="h-full">
                <article className="card card-lift h-full overflow-hidden">
                  {p.image ? (
                    <img src={p.image} alt={p.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[16/10] place-items-center bg-royal text-white">
                      <Icon name={p.icon} size={48} />
                    </div>
                  )}
                  <div className="p-6">
                    <Chip>{p.category}</Chip>
                    <h3 className="mt-4 text-xl font-bold">{p.title}</h3>
                    <p className="mt-1 text-sm font-semibold text-brand">{p.student}</p>
                    <p className="mt-3 leading-relaxed text-soft">{p.desc}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}
