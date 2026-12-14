import { Link } from "react-router-dom";
import { BrainCircuit, Code2, GraduationCap, Smartphone } from "lucide-react";
import Accordion from "../components/Accordion";
import Crew from "../components/Crew";
import { Asterisk, Burst, CodeSketch, Swirl } from "../components/Doodles";
import Marquee from "../components/Marquee";
import Reveal from "../components/Reveal";
import TeamShowcase from "../components/TeamShowcase";
import WorkshopCards from "../components/WorkshopCards";
import { Button, Chip, CtaBand, Heading, Notch, Section, TextLink } from "../components/ui";
import { proofLedgerImages, workshopSessionImages } from "../assets/images";
import type { Project } from "../data/content";
import { servicesCapabilityCards, servicesTechStack, stats } from "../data/content";
import { orBuiltin, useBlock, useFaqs, useProjects, useSiteConfig, useWorkshops } from "../lib/api";

const serviceIcons = [Code2, Smartphone, BrainCircuit, GraduationCap];

/** The five people behind the company, standing on brand-colour blocks. */
function HeroCrew() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[600px]">
      <div aria-hidden="true" className="absolute right-0 top-[10%] h-[34%] w-[66%] rounded-3xl bg-brand" />
      <Crew />
      <CodeSketch className="absolute left-[3%] top-[48%] w-[26%] text-white/25" />
      <CodeSketch className="absolute right-[3%] top-[13%] w-[24%] text-white/30" />
      <Burst className="absolute left-[10%] top-[12%] h-[13%] w-[13%] text-azure" />
      <Asterisk className="absolute right-[2%] top-0 h-12 w-12 text-royal" />
    </div>
  );
}

/** Small notched tile under the hero headline. */
function Doorway({ to, image, title, text }: { to: string; image?: string; title: string; text: string }) {
  return (
    <article className="card relative flex flex-col p-3">
      {image && <img src={image} alt="" className="aspect-[16/9] w-full rounded-2xl object-cover object-top" />}
      <h2 className="mt-3 px-1 text-lg font-bold">{title}</h2>
      <p className="px-1 pb-1 pr-16 text-sm leading-relaxed text-soft">{text}</p>
      <Notch to={to} label={title} />
    </article>
  );
}

export default function Home() {
  const projects = useProjects() as Project[];
  const workshops = useWorkshops();
  const faqs = useFaqs();
  const services = useBlock("servicesCapabilityCards", servicesCapabilityCards);
  const stack = useBlock("servicesTechStack", servicesTechStack);
  const { siteConfig } = useSiteConfig();

  const technologies = [...new Set(stack.flatMap((group) => group.items))];
  const shotsOf = (p: Project): string[] => orBuiltin(p.images, proofLedgerImages[p.id] ?? []);
  const studioProject = projects.find((p) => p.id === "project-pos") ?? projects[0];

  return (
    <>
      {/* HERO */}
      <section className="pb-12 pt-28 md:pt-36">
        <div className="wrap grid gap-x-12 gap-y-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <div className="lg:self-end">
            <h1 className="rise font-display text-[3rem] font-bold leading-[1.12] tracking-tight sm:text-7xl">
              Where <span className="hl">learning</span> meets innovation
            </h1>
            <p className="rise mt-6 max-w-md text-lg leading-relaxed text-soft [animation-delay:0.08s]">
              An Academy that engineers the next generation of talent, and a Studio that builds production-grade software for the industry.
            </p>
            <div className="rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 [animation-delay:0.16s]">
              <Button to="/contact" arrow>Get started</Button>
              <TextLink to="/portfolio">See our work</TextLink>
            </div>
          </div>
          <div className="rise [animation-delay:0.1s] lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <HeroCrew />
          </div>
          <div className="rise relative grid gap-4 self-start [animation-delay:0.24s] sm:grid-cols-2">
            <Swirl className="absolute -top-16 right-0 hidden h-16 w-20 text-royal xl:block" />
              <Doorway to="/academy" image={workshopSessionImages["workshop-1"]} title="Academy" text="ICT education and industry-focused training." />
              <Doorway to="/studio" image={studioProject && shotsOf(studioProject)[0]} title="Studio" text="Software development for real-world problems." />
          </div>
        </div>
      </section>

      {/* TECHNOLOGY STRIP */}
      {technologies.length > 0 && (
        <section className="py-8" aria-label="Technologies we work with">
          <Marquee speed={45}>
            {technologies.map((tech) => (
              <span key={tech} className="flex items-center gap-12 text-xl font-semibold text-soft">
                {tech}
                <Asterisk className="h-4 w-4 text-azure" />
              </span>
            ))}
          </Marquee>
        </section>
      )}

      {/* ABOUT */}
      <Section>
        <Heading
          title={<>A hybrid engine of <span className="hl">learning</span> &amp; development</>}
          lead="Techtitude Labs was forged in 2026 with a singular philosophy: you cannot teach modern technology effectively if you are not actively building it. Traditional academies teach theory. Traditional agencies just write code. We're building both, together, from the ground up."
        />
        <Reveal className="grid gap-3 sm:gap-4 lg:grid-cols-12">
          <img src={workshopSessionImages["workshop-1"]} alt="A TechTitude Labs ICT workshop" loading="lazy" className="h-full min-h-64 w-full rounded-3xl object-cover lg:col-span-7 lg:row-span-2" />
          <dl className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-5">
            {stats.map((s) => (
              <div key={s.label} className="flex min-h-36 flex-col justify-center rounded-3xl bg-brand p-3 text-center text-white sm:p-4">
                <dd className="text-3xl font-bold sm:text-5xl">{s.value}</dd>
                <dt className="mt-2 text-xs leading-snug text-white/90 sm:text-sm">{s.label}</dt>
              </div>
            ))}
          </dl>
          <div className="relative overflow-hidden rounded-3xl bg-royal p-7 text-white lg:col-span-5">
            <h3 className="text-2xl font-bold">The Dual-Core Synergy</h3>
            <p className="mt-3 max-w-sm leading-relaxed text-white/85">The Academy learns from the Studio's real projects. The Studio grows with the sharpest talent from the Academy.</p>
            <CodeSketch className="absolute -bottom-2 right-2 h-20 w-32 text-white/20" />
          </div>
        </Reveal>
      </Section>

      {/* SERVICES */}
      <Section>
        <Heading title={<>Services built for <span className="hl">real-world</span> problems</>} action={<TextLink to="/services">All services</TextLink>} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = serviceIcons[i % serviceIcons.length];
            return (
              <li key={s.title}>
                <Reveal delay={i * 0.07} className="h-full">
                  <article className="card relative flex h-full flex-col p-6 pb-20">
                    <Icon size={38} strokeWidth={1.5} className="text-brand" />
                    <h3 className="mt-6 text-2xl font-bold leading-tight">{s.title}</h3>
                    <p className="mt-3 leading-relaxed text-soft">{s.desc}</p>
                    <Notch to="/services" label={`Explore ${s.title}`} />
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* PROJECTS */}
      {projects.length > 0 && (
        <Section id="projects">
          <Heading title={<>Selected <span className="hl">projects</span></>} lead="We don't talk about theoretical architectures. We build them." />
          <ul className="grid gap-5 md:grid-cols-2">
            {projects.slice(0, 4).map((p, i) => (
              <li key={p.id}>
                <Reveal delay={(i % 2) * 0.08} className="h-full">
                  <article className="card group relative flex h-full flex-col p-3">
                    <Link to={`/portfolio#${p.id}`} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-2xl bg-night">
                      <img src={shotsOf(p)[0]} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                    </Link>
                    <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                      <h3 className="text-2xl font-bold tracking-tight">{p.title}</h3>
                      <p className="mt-2 leading-relaxed text-soft">{p.description}</p>
                      <ul className="mt-auto flex flex-wrap gap-2 pr-20 pt-5">
                        {p.stack.slice(0, 4).map((t) => <li key={t}><Chip>{t}</Chip></li>)}
                      </ul>
                    </div>
                    <Notch to={`/portfolio#${p.id}`} label={`View project: ${p.title}`} />
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <Button to="/portfolio" variant="outline" arrow>View all {projects.length} projects</Button>
          </div>
        </Section>
      )}

      {/* TEAM */}
      <Section id="team">
        <Heading title={<>Meet the <span className="hl">team</span></>} lead="The people behind the code." />
        <TeamShowcase />
      </Section>

      {/* EVENTS */}
      {workshops.length > 0 && (
        <Section id="events">
          <Heading title={<>Workshops &amp; <span className="hl">masterclasses</span></>} lead="Practical sessions from our Academy." action={<TextLink to="/workshops">All workshops</TextLink>} />
          <WorkshopCards workshops={workshops.slice(0, 4)} />
        </Section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <Section>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal className="relative">
              <h2 className="max-w-xs text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">Frequently asked <span className="hl">questions</span></h2>
              <Swirl className="mt-6 hidden h-20 w-24 -scale-x-100 text-royal lg:block" />
            </Reveal>
            <Accordion items={faqs} />
          </div>
        </Section>
      )}

      {/* CONTACT */}
      <CtaBand showTeam={false}>
        <Button to="/contact" variant="white" arrow>Contact Us</Button>
        <Button href={siteConfig.whatsapp.href} variant="ghost">WhatsApp {siteConfig.whatsapp.number}</Button>
        <p className="w-full text-white/80">
          Or email <a href={`mailto:${siteConfig.email}`} className="break-all font-semibold text-white underline underline-offset-4">{siteConfig.email}</a>
        </p>
      </CtaBand>
    </>
  );
}
