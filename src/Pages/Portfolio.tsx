/* Development "Case Studies" page. Layout follows the Case Studies mockup; the projects are the ones
   managed in the dashboard. The first project of the chosen filter is the featured one. */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Star, X } from "lucide-react";
import Reveal from "../components/Reveal";
import ImageSlideshow from "../components/ImageSlideshow";
import { ArrowNotch } from "../components/academy";
import { StudioBanner, StudioHero, TwoTone, studioLilacBand, studioWhiteBand } from "../components/studio";
import { Button, Chip } from "../components/ui";
import { caseStudiesPage, type Project } from "../data/content";
import { proofLedgerImages } from "../assets/images";
import { orBuiltin, useProjects, useReviews } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";
/* The supplied artwork, with the plain background made transparent. */

interface FilterItem {
  label: string;
  test: (category: string) => boolean;
}

/* Preset buckets plus any custom category added from the dashboard. */
const presetFilters: FilterItem[] = [
  { label: "All Projects", test: () => true },
  { label: "Tree Services", test: (c) => /tree/i.test(c) },
  { label: "Fencing", test: (c) => /fenc/i.test(c) },
  { label: "Landscaping", test: (c) => /landscap|garden/i.test(c) },
  { label: "Real Estate & Rental", test: (c) => /estate|rental/i.test(c) },
];

const shotsOf = (p: Project): string[] => {
  const built = orBuiltin(p.images, proofLedgerImages[p.id] ?? []);
  return built.length ? built : p.companyLogo ? [p.companyLogo] : [];
};

function Metrics({ project, count, large }: { project: Project; count: number; large?: boolean }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3">
      {project.metrics.slice(0, count).map((m) => (
        <div key={m.label} className="flex flex-col-reverse">
          <dt className="text-sm text-soft">{m.label}</dt>
          <dd className={cn("font-display font-bold leading-tight text-brand", large ? "text-2xl" : "text-lg")}>{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const Stack = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((t) => <li key={t}><Chip>{t}</Chip></li>)}
  </ul>
);

const SiteLink = ({ project }: { project: Project }) =>
  project.url ? (
    <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit the ${project.title} website`} className="inline-flex items-center gap-1 font-semibold text-brand">
      Visit website <ArrowUpRight size={16} />
    </a>
  ) : null;

const badge = "rounded-full bg-ice px-3 py-1 text-sm font-medium text-brand";

function Featured({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const shots = shotsOf(project);
  return (
    <article id={project.id} className="card group grid scroll-mt-28 gap-6 p-4 md:p-5 lg:grid-cols-2 lg:gap-8">
      <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-night lg:aspect-auto lg:min-h-[22rem]">
        <div className="absolute inset-0"><ImageSlideshow images={shots} alt={project.title} /></div>
      </div>
      <div className="flex flex-col items-start justify-center gap-4 lg:py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={badge}>Featured Case Study</span>
          {project.category && <span className="rounded-full bg-[#f3edfa] px-3 py-1 text-sm font-medium text-soft">{project.category}</span>}
          {project.companyLogo && (
            <img src={project.companyLogo} alt={project.client || project.title} className="h-8 max-w-[7rem] rounded-lg bg-white object-contain px-2 py-1 ring-1 ring-line" />
          )}
        </div>
        <h2 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{project.title}</h2>
        <p className="leading-relaxed text-soft">{project.description}</p>
        <Metrics project={project} count={3} large />
        <Stack items={project.stack.slice(0, 6)} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button onClick={onOpen} className="px-7">
            Read Full Case Study <ArrowUpRight size={18} />
          </Button>
          <SiteLink project={project} />
        </div>
      </div>
    </article>
  );
}

function Card({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const [shot] = shotsOf(project);
  return (
    <article id={project.id} className="card relative flex h-full scroll-mt-28 flex-col gap-4 p-4 sm:flex-row">
      {shot && <img src={shot} alt="" loading="lazy" className="aspect-[16/10] w-full shrink-0 rounded-xl object-cover object-top sm:aspect-auto sm:h-auto sm:w-40" />}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {project.category && <p className={badge}>{project.category}</p>}
          {project.companyLogo && (
            <img src={project.companyLogo} alt={project.client || project.title} className="h-7 max-w-[6rem] rounded-md bg-white object-contain px-1.5 py-0.5 ring-1 ring-line" />
          )}
        </div>
        <h3 className="text-lg font-semibold leading-snug"><TwoTone text={project.title} /></h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-soft">{project.description}</p>
        <Metrics project={project} count={2} />
        <SiteLink project={project} />
        <div className="mt-auto min-h-12 pr-16 pt-1">
          <Stack items={project.stack.slice(0, 3)} />
        </div>
      </div>
      <ArrowNotch small onClick={onOpen} label={`Read the ${project.title} case study`} icon={<ArrowUpRight size={22} />} />
    </article>
  );
}

/* The full story of one project, over the page. Escape or the close button shuts it. */
function Story({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const shots = shotsOf(project);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={project.title} className="m-auto w-[min(100%-2rem,48rem)] rounded-2xl bg-white p-0 text-night backdrop:bg-night/70">
      <div className="group flex flex-col gap-4 p-5 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {project.companyLogo && (
              <img src={project.companyLogo} alt={project.client || project.title} className="h-12 w-12 shrink-0 rounded-xl bg-paper object-contain p-1.5 ring-1 ring-line" />
            )}
            <div>
              {project.category && <p className="text-sm font-medium text-brand">{project.category}</p>}
              <h2 className="font-display text-2xl font-bold leading-tight">{project.title}</h2>
              {project.client && <p className="font-medium text-soft">{project.client}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-ice"><X size={22} /></button>
        </div>
        {shots.length > 0 && (
          <div className="relative aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-night">
            <ImageSlideshow images={shots} alt={project.title} />
          </div>
        )}
        <p className="leading-relaxed text-soft">{project.description}</p>
        {project.reviewText && (
          <figure className="rounded-2xl bg-[#f3edfa] p-4">
            <div className="flex items-center gap-3">
              {project.customerImage ? (
                <img src={project.customerImage} alt="" className="h-11 w-11 rounded-full object-cover object-top" />
              ) : (
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/15 font-display text-base font-bold text-brand">
                  {(project.customerName || project.client || project.title).charAt(0)}
                </span>
              )}
              <div>
                <p className="text-sm font-bold text-night">{project.customerName || project.client}</p>
                {project.customerRole && <p className="text-xs text-soft">{project.customerRole}</p>}
                <p className="mt-0.5 flex gap-0.5" aria-label={`${project.reviewRating || 5} out of 5 stars`}>
                  {Array.from({ length: project.reviewRating || 5 }, (_, i) => (
                    <Star key={i} size={13} className="fill-[#ffc21f] text-[#ffc21f]" />
                  ))}
                </p>
              </div>
            </div>
            <blockquote className="mt-3 text-sm leading-relaxed text-night/90">&ldquo;{project.reviewText}&rdquo;</blockquote>
          </figure>
        )}
        <Metrics project={project} count={project.metrics.length} large />
        <Stack items={project.stack} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button to="/studio/contact" arrow>Discuss a Similar Project</Button>
          <SiteLink project={project} />
        </div>
      </div>
    </dialog>
  );
}

export default function Portfolio() {
  const photo = usePhotos("casesImages");
  const projects = useProjects() as Project[];
  const studioReviews = useReviews("studio");
  const [filterLabel, setFilterLabel] = useState("All Projects");
  const [open, setOpen] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);
  const { hero, quote } = caseStudiesPage;
  const stats = useNumbers("studioNumbers", "casesTop", hero.stats);
  const [rating] = useNumbers("studioNumbers", "casesRating");

  // Build filter pills: preset buckets that match at least one project + any custom project categories.
  const extraCategories = Array.from(
    new Set(
      projects
        .map((p) => p.category?.trim() || "")
        .filter((cat) => cat && !presetFilters.slice(1).some((f) => f.test(cat))),
    ),
  );
  const filters: FilterItem[] = [
    ...presetFilters,
    ...extraCategories.map((cat) => ({
      label: cat,
      test: (c: string) => c.trim().toLowerCase() === cat.toLowerCase(),
    })),
  ];

  const activeFilter = filters.find((f) => f.label === filterLabel) ?? filters[0];
  const inFilter = (f: FilterItem) => projects.filter((p) => f.test(p.category || ""));
  const [featured, ...rest] = inFilter(activeFilter);
  const liveQuote = studioReviews[0];

  return (
    <>
      <StudioHero
        title={hero.title}
        lead={hero.lead}
        stats={stats}
        note={{ ...rating, className: "right-[6%]" }}
        art={{ src: photo.hero, alt: "A developer with glasses, working on a laptop", width: 782, height: 603 }}
        actions={
          <div role="group" aria-label="Filter projects" className="flex max-w-lg flex-wrap gap-2">
            {filters.filter((f) => f.label === "All Projects" || inFilter(f).length > 0).map((f) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={f.label === activeFilter.label}
                onClick={() => setFilterLabel(f.label)}
                className={cn("rounded-xl border px-4 py-2 text-sm font-medium transition-colors", f.label === activeFilter.label ? "border-brand bg-brand text-white" : "border-line bg-white text-night hover:border-brand")}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      <section className={studioLilacBand}>
        <div className="wrap flex flex-col gap-5">
          {featured && <Featured key={featured.id} project={featured} onOpen={() => setOpen(featured)} />}
          <ul className="grid gap-5 lg:grid-cols-2">
            {(showAll ? rest : rest.slice(0, 4)).map((p, i) => (
              <li key={p.id}>
                <Reveal delay={(i % 2) * 0.07} className="h-full">
                  <Card project={p} onOpen={() => setOpen(p)} />
                </Reveal>
              </li>
            ))}
          </ul>
          {!showAll && rest.length > 4 && (
            <Button onClick={() => setShowAll(true)} variant="outline" className="self-center">View more projects</Button>
          )}
        </div>
      </section>

      <section className={studioWhiteBand}>
        <Reveal className="wrap">
          <figure className="card mx-auto max-w-3xl p-6 md:p-8">
            <p role="img" aria-label={`${liveQuote ? (liveQuote.rating ?? 5) : quote.rating} out of 5 stars`} className="flex gap-1">
              {Array.from({ length: liveQuote ? (liveQuote.rating ?? 5) : quote.rating }, (_, i) => (
                <Star key={i} size={18} className="fill-brand text-brand" />
              ))}
            </p>
            <blockquote className="mt-4 text-lg leading-relaxed">&ldquo;{liveQuote ? liveQuote.text : quote.text}&rdquo;</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              {liveQuote?.photo && (
                <img src={liveQuote.photo} alt="" className="h-12 w-12 rounded-full object-cover object-top" />
              )}
              <div>
                <span className="block font-bold">{liveQuote ? liveQuote.name : quote.name}</span>
                <span className="text-sm text-soft">
                  {liveQuote ? liveQuote.role : `${quote.role}. Sample quote, shown for the layout.`}
                </span>
              </div>
            </figcaption>
          </figure>
        </Reveal>
      </section>

      {open && <Story project={open} onClose={() => setOpen(null)} />}

      <div className="bg-[#ece2f9]"><StudioBanner {...caseStudiesPage.banner} /></div>
    </>
  );
}
