import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import ImageSlideshow from "./ImageSlideshow";
import { Chip } from "./ui";
import { proofLedgerImages } from "../assets/images";
import { orBuiltin } from "../lib/api";
import type { Project } from "../data/content";
import { cn } from "../lib/utils";

/** One project as an editorial row: large preview on one side, story on the other. */
export default function ProjectFeature({ project, flip, detailed }: { project: Project; flip?: boolean; detailed?: boolean }) {
  const shots: string[] = orBuiltin(project.images, proofLedgerImages[project.id] ?? []);
  return (
    <Reveal>
      <article id={project.id} className="grid scroll-mt-28 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className={cn("group relative lg:col-span-7", flip && "lg:order-2")}>
          <div className="rounded-3xl bg-royal p-3 sm:p-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-night">
              <ImageSlideshow images={shots} alt={project.title} />
            </div>
          </div>
        </div>

        <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
          <p className="inline-flex rounded-full bg-tile px-3 py-1 text-sm font-medium text-soft">{project.category}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{project.title}</h3>
          <p className="mt-1 font-medium text-soft">{project.client}</p>
          <p className="mt-4 text-lg leading-relaxed text-soft">{project.description}</p>

          {detailed && (
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {project.metrics.map((m) => (
                <div key={m.label} className="rounded-2xl bg-tile p-3">
                  <dt className="text-sm text-soft">{m.label}</dt>
                  <dd className="mt-1 break-words text-base font-bold sm:text-lg">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <ul className="mt-6 flex flex-wrap gap-2">
            {(detailed ? project.stack : project.stack.slice(0, 4)).map((t) => (
              <li key={t}><Chip>{t}</Chip></li>
            ))}
          </ul>

          {!detailed && (
            <Link to={`/portfolio#${project.id}`} className="group mt-7 inline-flex items-center gap-2 font-semibold text-brand">
              View Project <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </article>
    </Reveal>
  );
}
