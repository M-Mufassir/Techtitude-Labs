/* Building blocks of the Development Studio look, shared by its pages. */
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import { ArrowNotch } from "./academy";
import { Button } from "./ui";
import { Burst } from "./Doodles";
import { Icon } from "../lib/icons";
import { cn } from "../lib/utils";
/* Cut from src/Reference/R-19.jpeg. */
/* Cut from the icon sheet, src/Reference/R-20.png. */
import asterisk from "../assets/studio/icons/asterisk.webp";
import branches from "../assets/studio/icons/branches.webp";
import bulb from "../assets/studio/icons/bulb.webp";
import chip from "../assets/studio/icons/chip.webp";
import cloudServer from "../assets/studio/icons/cloud-server.webp";
import code from "../assets/studio/icons/code.webp";
import curve from "../assets/studio/icons/curve.webp";
import database from "../assets/studio/icons/database.webp";
import laptop from "../assets/studio/icons/laptop.webp";
import phone from "../assets/studio/icons/phone.webp";
import rocket from "../assets/studio/icons/rocket.webp";
import sparkles from "../assets/studio/icons/sparkles.webp";
import swirl from "../assets/studio/icons/swirl.webp";
import timer from "../assets/studio/icons/timer.webp";
import tools from "../assets/studio/icons/tools.webp";
import wave from "../assets/studio/icons/wave.webp";
import { usePhotos } from "../data/photos";

const art = { asterisk, branches, bulb, chip, cloudServer, code, curve, database, laptop, phone, rocket, sparkles, swirl, timer, tools, wave };

/* Content and the dashboard name icons the lucide way; these names have a drawn version. */
const byName: Record<string, keyof typeof art> = {
  Code: "code", Code2: "code", Cloud: "cloudServer", CloudCog: "cloudServer", Server: "cloudServer",
  Cpu: "chip", BrainCircuit: "chip", Bot: "chip", Database: "database", Laptop: "laptop", Monitor: "laptop", Hammer: "laptop",
  Layers3: "branches", GitBranch: "branches", Network: "branches", Compass: "bulb", Lightbulb: "bulb", GraduationCap: "bulb",
  Smartphone: "phone", Target: "phone", Rocket: "rocket", Wrench: "tools", Settings: "tools", ShieldCheck: "tools",
};

/** `name` is a drawing from the sheet or a lucide icon name; lucide is the fallback. Decorative. */
export function StudioIcon({ name, className }: { name: string; className?: string }) {
  const key = (name in art ? name : byName[name]) as keyof typeof art | undefined;
  if (!key) return <Icon name={name} aria-hidden="true" className={cn("text-brand", className)} />;
  return <img src={art[key]} alt="" aria-hidden="true" className={cn("pointer-events-none object-contain", className)} />;
}

/* Page bands: each sets its card colour and corner cut-out colour. Neighbouring sections never share one. */
export const studioWhiteBand = "bg-white py-14 md:py-20 [--color-tile:#f3edfa] [--notch:#fff]";
export const studioLilacBand = "bg-[#ece2f9] py-14 md:py-20 [--color-tile:#fff] [--notch:#ece2f9]";

/* The academy title colouring: the first word dark, the rest in the brand colour. */
export function TwoTone({ text }: { text: string }) {
  const [first, ...rest] = text.split(" ");
  return <>{first} <span className="text-brand">{rest.join(" ")}</span></>;
}

/* The academy tile: title and text on top, a drawing bottom left, an arrow cut into the bottom right corner. */
export function StudioTile({ title, desc, icon, to, label }: { title: string; desc: string; icon: ReactNode; to: string; label: string }) {
  return (
    <article className="card relative flex h-full min-h-72 flex-col p-7">
      <h3 className="text-[1.6rem] font-semibold leading-tight"><TwoTone text={title} /></h3>
      <p className="mt-4 text-[15px] leading-relaxed text-soft">{desc}</p>
      <div className="mt-auto flex min-h-16 items-end pr-20 pt-6">{icon}</div>
      <ArrowNotch to={to} label={label} icon={<ArrowUpRight size={28} />} />
    </article>
  );
}

type Art = { src: string; alt: string; width: number; height: number };

/* From lg up the hero fits the first screen: both columns end on one line, and the artwork and type shrink with short windows. */
export function StudioHero({ title, lead, primaryCta, secondaryCta, actions, stats, art, note }: {
  title: string;
  lead: string;
  primaryCta?: string;
  secondaryCta?: string;
  /** Replaces the two buttons. */
  actions?: ReactNode;
  stats: { value: string; label: string; prefix?: string; icon?: ReactNode }[];
  art: Art;
  /** Sits on the lower right of the artwork's panel. */
  note?: { value: string; label: string; className?: string };
}) {
  return (
    <section className="overflow-hidden pt-28 md:pt-32 lg:flex lg:min-h-[min(100svh,46rem)] lg:flex-col lg:justify-center lg:pb-6 lg:pt-24">
      <div className="wrap grid items-end gap-10 lg:grid-cols-2 lg:gap-8">
        <div className="rise relative">
          <h1 className="max-w-[13em] font-display text-[2.6rem] font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-[length:min(3rem,7.6svh)] xl:text-[length:min(3.4rem,7.6svh)]">{title}</h1>
          <Burst className="absolute -top-6 right-2 hidden h-12 w-12 -rotate-12 text-azure lg:block" />
          <p className="mt-6 max-w-md leading-relaxed text-soft lg:mt-[min(3svh,1.5rem)]">{lead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-[min(4svh,2rem)]">
            {actions ?? (
              <>
                <Button to="/studio/contact" className="px-8">{primaryCta}</Button>
                <Link to="/portfolio" className="inline-flex items-center gap-2 py-2 font-semibold text-brand">
                  {secondaryCta} <ArrowUpRight size={18} />
                </Link>
              </>
            )}
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-3 lg:mt-[min(5svh,2.5rem)]">
            {stats.map((s, i) => (
              <div key={i} className="flex flex-col rounded-2xl bg-ice p-4">
                {s.icon && <span aria-hidden="true" className="mb-2 text-brand">{s.icon}</span>}
                <div className="flex flex-col-reverse gap-1.5">
                  <dt className="text-sm leading-snug text-soft">{s.label}</dt>
                  <dd className={cn("font-display text-xl font-bold leading-tight text-deep sm:text-2xl xl:whitespace-nowrap xl:text-[1.7rem]", s.value.length > 7 && "max-sm:text-[0.95rem] lg:max-xl:text-xl")}>
                    {s.prefix && <span className="mr-1.5 block text-sm sm:inline sm:text-base">{s.prefix}</span>}
                    {s.value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div className="rise relative mx-auto w-full max-w-[34rem] [animation-delay:0.12s] [container-type:inline-size] lg:mx-0 lg:w-[min(100%,calc((100svh-7.5rem)*var(--ratio)))] lg:max-w-none lg:justify-self-end" style={{ "--ratio": art.width / art.height } as CSSProperties}>
          <img src={art.src} alt={art.alt} width={art.width} height={art.height} className="h-auto w-full" />
          {note && (
            <p className={cn("absolute bottom-[4%] right-[3%] text-right text-white [text-shadow:0_1px_8px_rgb(40_0_80/0.6)]", note.className)}>
              <span className="block font-display text-[length:5cqw] font-bold leading-none">{note.value}</span>
              <span className="text-[length:max(2.4cqw,11px)]">{note.label}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/* The artwork has blank tiles; each figure sits on the tile given by its `place` from md up, and below the artwork on phones. */
export function StudioFigures({ title, art, figures, places, split, className = "pt-16 md:pt-24" }: {
  title: string;
  art: Art;
  figures: { value: string; label: string; prefix?: string }[];
  places: string[];
  /** Column widths of heading and artwork from lg up. */
  split: string;
  /** Band colour and spacing. */
  className?: string;
}) {
  return (
    <section className={cn("overflow-hidden", className)}>
      <div className={cn("wrap grid gap-6 lg:items-center lg:gap-6", split)}>
        <Reveal>
          <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-[2.6rem]">{title}</h2>
        </Reveal>
        <Reveal className="relative grid grid-cols-2 gap-3 [container-type:inline-size] md:block">
          <img src={art.src} alt={art.alt} width={art.width} height={art.height} loading="lazy" className="col-span-2 h-auto w-full" />
          <dl className="contents">
            {figures.map((c, i) => (
              <div key={places[i]} className={cn("flex flex-col justify-center rounded-2xl bg-brand p-3 text-white md:absolute md:rounded-none md:bg-transparent md:px-[1.8cqw] md:py-0", places[i])}>
                <dd className="order-1 flex items-baseline gap-[0.6cqw] font-display text-2xl font-bold leading-none md:text-[length:3cqw]">
                  {c.prefix && <span className="text-sm md:text-[length:max(1.7cqw,11px)]">{c.prefix}</span>}
                  {c.value}
                </dd>
                <dt className="order-2 mt-1 text-xs leading-snug md:text-[length:max(1.3cqw,11px)]">{c.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

/* The artwork has no text. From md up the text sits on it, sized to its width; phones show its left end with the text below. */
export function StudioBanner({ title = "Join our community of tech partners", text = "Looking to build custom software? Let\u2019s discuss your product roadmap.", to = "/studio/contact" }) {
  const photo = usePhotos("studioBannerImages");
  return (
    <section className="py-16 md:py-24">
      <div className="wrap">
        <Reveal className="relative [container-type:inline-size]">
          <img src={photo.banner} alt="A smiling developer holding a tablet" width={1524} height={295} loading="lazy" className="h-44 w-full object-cover object-left md:h-auto" />
          <div className="rounded-b-2xl bg-royal px-7 pb-10 pt-7 text-white md:absolute md:bottom-0 md:left-[27%] md:right-[19%] md:top-[14%] md:flex md:flex-col md:justify-center md:bg-transparent md:p-0">
            <p className="text-2xl font-bold md:text-[length:2.3cqw] md:leading-tight">Get in Touch</p>
            <h2 className="mt-1 font-display text-2xl font-bold leading-tight md:text-[length:2.3cqw]">{title}</h2>
            <p className="mt-3 leading-relaxed text-white/85 md:mt-[0.8cqw] md:text-[length:max(1.2cqw,12px)] md:leading-snug">{text}</p>
            <Link to={to} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-royal md:hidden">
              Contact us <ArrowUpRight size={16} />
            </Link>
          </div>
          {/* Over the arrow tile drawn in the artwork. */}
          <Link to={to} aria-label="Contact us about a project" className="absolute left-[92.3%] top-[14%] hidden h-[37.5%] w-[7.6%] rounded-xl transition-colors hover:bg-white/25 md:block" />
        </Reveal>
      </div>
    </section>
  );
}
